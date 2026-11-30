import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { randomToken, sha256 } from "@/lib/security/crypto";
import type { Role } from "@/lib/security/policy";
import { LOGIN_URL } from "@/lib/paths";
import { db, nowIso } from "./db";

export const SESSION_COOKIE = "lacasa_sesion";
const SESSION_HOURS = 8;

export type SessionUser = {
  id: number;
  email: string;
  name: string;
  role: Role;
  mfaEnabled: boolean;
};

export type CurrentSession = {
  idHash: string;
  /** Hora en que se verificó el segundo factor en esta sesión, si se hizo. */
  mfaAt: string | null;
  user: SessionUser;
  /** El usuario tiene MFA activo pero todavía no puso el código de esta sesión. */
  mfaPending: boolean;
};

type Row = {
  id_hash: string;
  expira_at: string;
  mfa_at: string | null;
  id: number;
  email: string;
  nombre: string;
  rol: Role;
  totp_activo: number;
};

/** Crea la sesión y deja la cookie. La base guarda el hash, nunca el token. */
export async function startSession(
  userId: number,
  options: { mfaDone: boolean; ip: string; agent: string | null }
): Promise<void> {
  const token = randomToken();
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_HOURS * 3600 * 1000);
  db()
    .prepare(
      "INSERT INTO sesiones (id_hash, usuario_id, creada_at, expira_at, mfa_at, ip, agente) VALUES (?, ?, ?, ?, ?, ?, ?)"
    )
    .run(
      sha256(token),
      userId,
      now.toISOString(),
      expires.toISOString(),
      options.mfaDone ? now.toISOString() : null,
      options.ip,
      options.agent
    );
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires,
  });
}

/** La sesión del navegador que hace la petición, o null. Una sola consulta por render. */
export const currentSession = cache(async (): Promise<CurrentSession | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const row = db()
    .prepare(
      `SELECT s.id_hash, s.expira_at, s.mfa_at, u.id, u.email, u.nombre, u.rol, u.totp_activo
       FROM sesiones s JOIN usuarios u ON u.id = s.usuario_id
       WHERE s.id_hash = ?`
    )
    .get(sha256(token)) as Row | undefined;
  if (!row || row.expira_at <= nowIso()) return null;
  const mfaEnabled = row.totp_activo === 1;
  return {
    idHash: row.id_hash,
    mfaAt: row.mfa_at,
    mfaPending: mfaEnabled && !row.mfa_at,
    user: { id: row.id, email: row.email, name: row.nombre, role: row.rol, mfaEnabled },
  };
});

/** Para páginas: sin sesión completa, de vuelta a la pantalla de entrada. */
export async function requireSession(): Promise<CurrentSession> {
  const session = await currentSession();
  if (!session) redirect(LOGIN_URL);
  if (session.mfaPending) redirect(`${LOGIN_URL}?paso=codigo`);
  return session;
}

export function markMfaVerified(idHash: string): void {
  db().prepare("UPDATE sesiones SET mfa_at = ? WHERE id_hash = ?").run(nowIso(), idHash);
}

export async function endSession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) db().prepare("DELETE FROM sesiones WHERE id_hash = ?").run(sha256(token));
  store.delete(SESSION_COOKIE);
}

/** Cierra todas las sesiones de un usuario (por ejemplo, al eliminar la cuenta). */
export function endAllSessions(userId: number): void {
  db().prepare("DELETE FROM sesiones WHERE usuario_id = ?").run(userId);
}
