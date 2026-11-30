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
