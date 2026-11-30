import "server-only";
import { decrypt, encrypt, keyIdOf } from "@/lib/security/crypto";
import { db, nowIso } from "./db";
import { dataKeyring } from "./keys";

type HouseRow = {
  id: number;
  usuario_id: number;
  casa: string;
  usuario_cifrado: string;
  clave_cifrada: string;
  creada_at: string;
};

/** Lo único que sale hacia el navegador: nunca la contraseña, ni el usuario completo. */
export type HouseView = {
  id: number;
  house: string;
  maskedUser: string;
  keyVersion: string;
  connectedAt: string;
};

// El aad ata cada dato cifrado a su fila y su campo.
const aad = (id: number, field: "usuario" | "clave") => `casa:${id}:${field}`;

function mask(value: string): string {
  const at = value.indexOf("@");
  const name = at > 0 ? value.slice(0, at) : value;
  const tail = at > 0 ? value.slice(at) : "";
  return `${name.slice(0, 2)}${"•".repeat(Math.max(3, name.length - 2))}${tail}`;
}

export function listHouses(ownerId: number): HouseView[] {
  const rows = db()
    .prepare("SELECT * FROM casas WHERE usuario_id = ? ORDER BY id")
    .all(ownerId) as HouseRow[];
  const keyring = dataKeyring();
  return rows.map((row) => ({
    id: row.id,
    house: row.casa,
    maskedUser: mask(decrypt(row.usuario_cifrado, aad(row.id, "usuario"), keyring)),
    keyVersion: keyIdOf(row.clave_cifrada),
    connectedAt: row.creada_at,
  }));
}

export function addHouse(ownerId: number, house: string, username: string, password: string): number {
  const connection = db();
  const keyring = dataKeyring();
  connection.exec("BEGIN");
  try {
    // Primero la fila (para conocer su id), luego los datos cifrados atados a ese id.
    const { lastInsertRowid } = connection
      .prepare(
        "INSERT INTO casas (usuario_id, casa, usuario_cifrado, clave_cifrada, creada_at) VALUES (?, ?, '', '', ?)"
      )
      .run(ownerId, house, nowIso());
    const id = Number(lastInsertRowid);
    connection
      .prepare("UPDATE casas SET usuario_cifrado = ?, clave_cifrada = ? WHERE id = ?")
      .run(encrypt(username, aad(id, "usuario"), keyring), encrypt(password, aad(id, "clave"), keyring), id);
    connection.exec("COMMIT");
    return id;
  } catch (error) {
    connection.exec("ROLLBACK");
    throw error;
  }
}

export const houseOwner = (id: number) =>
  (db().prepare("SELECT usuario_id FROM casas WHERE id = ?").get(id) as { usuario_id: number } | undefined)
    ?.usuario_id;

export const deleteHouse = (id: number) => db().prepare("DELETE FROM casas WHERE id = ?").run(id);
