import { NextResponse } from "next/server";
import { FAILED_LOGIN_WINDOW_MS, LOCKOUT_MS, lockedUntil } from "@/lib/security/policy";
import { audit, recentLoginFailures } from "@/lib/server/audit";
import { clientIp, fail, readJson, rejectForeignOrigin } from "@/lib/server/http";
import { verifyPassword } from "@/lib/server/passwords";
import { startSession } from "@/lib/server/session";
import { findUserByEmail } from "@/lib/server/users";

type Body = { email: string; clave: string };

const WRONG = "Correo o contraseña incorrectos.";

export async function POST(request: Request) {
  const foreign = rejectForeignOrigin(request);
  if (foreign) return foreign;

  const body = await readJson<Body>(request);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.clave === "string" ? body.clave : "";
  const ip = clientIp(request);
  const now = new Date();

  // Límite de intentos: se revisa ANTES de verificar la contraseña, para que
  // un bloqueado no pueda seguir probando aunque acierte.
  const since = new Date(now.getTime() - FAILED_LOGIN_WINDOW_MS - LOCKOUT_MS).toISOString();
  const blockedUntil = lockedUntil(recentLoginFailures(email, ip, since), now);
  if (blockedUntil) {
    audit({ type: "intento_bloqueado", level: "aviso", email, ip });
    const minutes = Math.ceil((blockedUntil.getTime() - now.getTime()) / 60000);
    return fail(429, `Demasiados intentos fallidos. Espera ${minutes} min y vuelve a intentar.`);
  }

  const user = email ? findUserByEmail(email) : undefined;
  const valid = await verifyPassword(user?.clave_hash ?? null, password);

  if (!user || !valid) {
    audit({ type: "inicio_fallido", level: "aviso", userId: user?.id, email, ip });
    if (lockedUntil(recentLoginFailures(email, ip, since), new Date())) {
      // Equivale a la regla de Wazuh de la diapositiva 164: 5 fallos en 60 s.
      audit({ type: "bloqueo_por_intentos", level: "alerta", userId: user?.id, email, ip });
    }
    // Mismo mensaje si el correo no existe o si la clave está mal: no se revela
    // qué correos tienen cuenta.
    return fail(401, WRONG);
  }

  const mfa = user.totp_activo === 1;
  await startSession(user.id, { mfaDone: false, ip, agent: request.headers.get("user-agent") });
  if (!mfa) audit({ type: "inicio_sesion", level: "info", userId: user.id, email, ip });
  return NextResponse.json({ ok: true, codigo: mfa });
}
