import "server-only";
import { decrypt, encrypt } from "@/lib/security/crypto";
import type { Role } from "@/lib/security/policy";
import { db, nowIso } from "./db";
import { dataKeyring } from "./keys";

export type UserRow = {
  id: number;
  email: string;
  nombre: string;
  clave_hash: string;
  rol: Role;
  totp_secreto: string | null;
  totp_activo: number;
  totp_ultimo_paso: number;
};

export const findUserByEmail = (email: string) =>
  db().prepare("SELECT * FROM usuarios WHERE email = ?").get(email) as UserRow | undefined;

export const findUserById = (id: number) =>
  db().prepare("SELECT * FROM usuarios WHERE id = ?").get(id) as UserRow | undefined;

export function createUser(input: { name: string; email: string; passwordHash: string }): number {
  const now = nowIso();
  const result = db()
    .prepare(
      "INSERT INTO usuarios (email, nombre, clave_hash, consentimiento_at, creado_at) VALUES (?, ?, ?, ?, ?)"
    )
    .run(input.email, input.name, input.passwordHash, now, now);
  return Number(result.lastInsertRowid);
}

// El secreto del segundo factor también se cifra: quien robe la base no puede
// generar los códigos de nadie.
const totpAad = (userId: number) => `usuario:${userId}:totp`;

export function storePendingTotpSecret(userId: number, secret: string): void {
  db()
    .prepare("UPDATE usuarios SET totp_secreto = ?, totp_activo = 0, totp_ultimo_paso = 0 WHERE id = ?")
    .run(encrypt(secret, totpAad(userId), dataKeyring()), userId);
}

export function readTotpSecret(user: UserRow): string | null {
  return user.totp_secreto ? decrypt(user.totp_secreto, totpAad(user.id), dataKeyring()) : null;
}

export function activateTotp(userId: number, usedStep: number): void {
  db()
    .prepare("UPDATE usuarios SET totp_activo = 1, totp_ultimo_paso = ? WHERE id = ?")
    .run(usedStep, userId);
}

export function recordTotpStep(userId: number, usedStep: number): void {
  db().prepare("UPDATE usuarios SET totp_ultimo_paso = ? WHERE id = ?").run(usedStep, userId);
}

/**
 * Derecho de consulta (Ley 1581 de 2012, art. 8): todo lo que LaCASA guarda de
 * la persona. Las cuentas de casas salen enmascaradas y la contraseña nunca.
 */
export function exportUserData(userId: number) {
  const connection = db();
  const user = connection
    .prepare("SELECT id, email, nombre, rol, totp_activo, consentimiento_at, creado_at FROM usuarios WHERE id = ?")
    .get(userId) as
    | { id: number; email: string; nombre: string; rol: Role; totp_activo: number; consentimiento_at: string; creado_at: string }
    | undefined;
  if (!user) return null;
  const limits = connection
    .prepare("SELECT perdida_max_mes, apuestas_max_dia, actualizado_at FROM limites WHERE usuario_id = ?")
    .get(userId) as { perdida_max_mes: number; apuestas_max_dia: number; actualizado_at: string } | undefined;
  const sessions = connection
    .prepare("SELECT creada_at, expira_at, ip, agente FROM sesiones WHERE usuario_id = ? ORDER BY creada_at DESC")
    .all(userId) as { creada_at: string; expira_at: string; ip: string | null; agente: string | null }[];
  const events = connection
    .prepare("SELECT at, tipo, ip FROM eventos WHERE usuario_id = ? ORDER BY id DESC LIMIT 200")
    .all(userId) as { at: string; tipo: string; ip: string | null }[];
  return {
    generado: nowIso(),
    responsable: "LaCASA",
    cuenta: {
      nombre: user.nombre,
      correo: user.email,
      rol: user.rol,
      segundoFactorActivo: user.totp_activo === 1,
      autorizacionDatos: user.consentimiento_at,
      creada: user.creado_at,
    },
    limites: limits
      ? { perdidaMaximaMes: limits.perdida_max_mes, apuestasMaximasDia: limits.apuestas_max_dia, actualizados: limits.actualizado_at }
      : null,
    sesiones: sessions,
    eventosDeSeguridad: events,
  };
}

/** Derecho de actualización (Ley 1581 de 2012, art. 8). */
export function updateUserName(userId: number, name: string): void {
  db().prepare("UPDATE usuarios SET nombre = ? WHERE id = ?").run(name, userId);
}

/**
 * Derecho de supresión (Ley 1581 de 2012): borra la cuenta y, en cascada, sus
 * sesiones, casas y límites. El registro de seguridad se conserva por
 * obligación de trazabilidad, pero sin el correo de la persona.
 */
export function deleteUserAndData(userId: number): void {
  const connection = db();
  connection.exec("BEGIN");
  try {
    connection.prepare("UPDATE eventos SET email = NULL WHERE usuario_id = ?").run(userId);
    connection.prepare("DELETE FROM usuarios WHERE id = ?").run(userId);
    connection.exec("COMMIT");
  } catch (error) {
    connection.exec("ROLLBACK");
    throw error;
  }
}
