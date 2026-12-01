import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

/**
 * Llaves AES-256 por versión. `active` cifra lo nuevo; las demás siguen
 * descifrando lo viejo, así una llave se puede rotar sin perder datos.
 */
export type Keyring = { active: string; keys: ReadonlyMap<string, Buffer> };

const ALGORITHM = "aes-256-gcm";
const IV_BYTES = 12;

/** "v1:<base64 de 32 bytes>" → Buffer, o error si no mide 32 bytes. */
export function parseKey(base64: string): Buffer {
  const key = Buffer.from(base64, "base64");
  if (key.length !== 32) {
    throw new Error("Cada llave AES-256 debe medir exactamente 32 bytes");
  }
  return key;
}

/**
 * Cifra con AES-256-GCM. `aad` ata el texto cifrado a su lugar (por ejemplo
 * "casa:12:clave"): si alguien lo copia a otra fila, el descifrado falla.
 * Formato: versión.iv.etiqueta.cifrado, todo en base64url.
 */
export function encrypt(plain: string, aad: string, keyring: Keyring): string {
  const key = keyring.keys.get(keyring.active);
  if (!key) throw new Error(`No existe la llave activa ${keyring.active}`);
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv(ALGORITHM, key, iv);
  cipher.setAAD(Buffer.from(aad, "utf8"));
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return [
    keyring.active,
    iv.toString("base64url"),
    cipher.getAuthTag().toString("base64url"),
    data.toString("base64url"),
  ].join(".");
}

/** Descifra; lanza un error si el dato o su `aad` fueron alterados. */
export function decrypt(token: string, aad: string, keyring: Keyring): string {
  const parts = token.split(".");
  if (parts.length !== 4) throw new Error("Formato de dato cifrado inválido");
  const [keyId, iv, tag, data] = parts;
  // Map y no objeto: un id como "__proto__" o "constructor" no encuentra nada.
  const key = keyring.keys.get(keyId);
  if (!key) throw new Error(`No existe la llave ${keyId} para descifrar`);
  const decipher = createDecipheriv(ALGORITHM, key, Buffer.from(iv, "base64url"));
  decipher.setAAD(Buffer.from(aad, "utf8"));
  decipher.setAuthTag(Buffer.from(tag, "base64url"));
  return Buffer.concat([
    decipher.update(Buffer.from(data, "base64url")),
    decipher.final(),
  ]).toString("utf8");
}

export const keyIdOf = (token: string) => token.split(".")[0];

export const sha256 = (value: string | Buffer) =>
  createHash("sha256").update(value).digest("hex");

/** Token aleatorio para sesiones y desafíos: 32 bytes = 256 bits. */
export const randomToken = (bytes = 32) => randomBytes(bytes).toString("base64url");

/** Compara dos textos sin filtrar por el tiempo cuántos caracteres coinciden. */
export function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}
