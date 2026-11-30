/**
 * Reglas de acceso de LaCASA. Son funciones puras: no leen la base ni la
 * sesión, reciben los datos y responden. Por eso se pueden probar solas.
 */

export type Role = "usuario" | "admin";
export type Actor = { id: number; role: Role };

// ── RBAC: lo que permite el rol ────────────────────────────────────────────

/** Solo el administrador ve el registro de seguridad. */
export const canViewSecurityLog = (actor: Actor) => actor.role === "admin";

// ── ABAC: lo que permiten los atributos del dato ───────────────────────────

/**
 * Cada quien ve solo sus propias cuentas de casas de apuestas. El rol no
 * importa: el administrador tampoco puede leer las de otro usuario.
 */
export const canUseHouseAccount = (actor: Actor, ownerId: number) => actor.id === ownerId;

export type Limits = { maxLossMonth: number; maxBetsDay: number };
export type LimitDecision = { ok: true } | { ok: false; reason: string };

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Juego responsable: bajar un límite siempre se puede, de inmediato. Subirlo
 * solo si pasaron 24 horas desde el último cambio, para frenar una decisión
 * impulsiva en caliente.
 */
export function decideLimitChange(
  current: (Limits & { updatedAt: Date }) | null,
  next: Limits,
  now: Date
): LimitDecision {
  if (!current) return { ok: true };
  const raises = next.maxLossMonth > current.maxLossMonth || next.maxBetsDay > current.maxBetsDay;
  if (!raises) return { ok: true };
  const elapsed = now.getTime() - current.updatedAt.getTime();
  if (elapsed < DAY_MS) {
    const hours = Math.ceil((DAY_MS - elapsed) / (60 * 60 * 1000));
    return {
      ok: false,
      reason: `Los límites no se pueden subir el mismo día en que se cambiaron. Podrás hacerlo en ${hours} h.`,
    };
  }
  return { ok: true };
}

// ── Límite de intentos ─────────────────────────────────────────────────────

export const MAX_FAILED_LOGINS = 5;
export const FAILED_LOGIN_WINDOW_MS = 60 * 1000;
export const LOCKOUT_MS = 5 * 60 * 1000;

/**
 * Regla tomada de Wazuh (diapositiva 164): 5 fallos en 60 segundos. Recibe
 * las horas de los fallos recientes y dice hasta cuándo queda bloqueado.
 */
export function lockedUntil(failureTimes: Date[], now: Date): Date | null {
  const sorted = [...failureTimes].sort((a, b) => a.getTime() - b.getTime());
  for (let i = 0; i + MAX_FAILED_LOGINS - 1 < sorted.length; i++) {
    const first = sorted.at(i)!;
    const fifth = sorted.at(i + MAX_FAILED_LOGINS - 1)!;
    if (fifth.getTime() - first.getTime() <= FAILED_LOGIN_WINDOW_MS) {
      const until = new Date(fifth.getTime() + LOCKOUT_MS);
      if (until > now) return until;
    }
  }
  return null;
}

// ── Contraseñas ────────────────────────────────────────────────────────────

const COMMON_PASSWORDS = new Set([
  "1234567890",
  "12345678910",
  "contraseña",
  "contrasena1",
  "password123",
  "qwertyuiop",
  "lacasa1234",
  "colombia123",
  "millonarios",
  "nacional123",
]);

/** Devuelve el problema de la contraseña, o null si sirve. */
export function passwordProblem(password: string, email: string): string | null {
  if (password.length < 10) return "La contraseña debe tener al menos 10 caracteres.";
  if (password.length > 128) return "La contraseña no puede pasar de 128 caracteres.";
  const lower = password.toLowerCase();
  if (COMMON_PASSWORDS.has(lower)) return "Esa contraseña es de las más usadas: elige otra.";
  const local = email.split("@")[0]?.toLowerCase() ?? "";
  if (local.length >= 4 && lower.includes(local)) {
    return "La contraseña no puede contener tu correo.";
  }
  return null;
}

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
