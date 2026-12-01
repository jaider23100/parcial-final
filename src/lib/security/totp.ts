import { createHmac, randomBytes } from "node:crypto";
import { safeEqual } from "./crypto";

/** Segundo factor por código temporal (RFC 6238): 6 dígitos cada 30 s. */

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const STEP_SECONDS = 30;
const DIGITS = 6;

export function base32Encode(data: Buffer): string {
  let bits = 0;
  let value = 0;
  let out = "";
  for (const byte of data) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += ALPHABET.charAt((value >>> (bits - 5)) & 31);
      bits -= 5;
    }
  }
  if (bits > 0) out += ALPHABET.charAt((value << (5 - bits)) & 31);
  return out;
}

export function base32Decode(text: string): Buffer {
  const clean = text.replace(/[\s=]/g, "").toUpperCase();
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const char of clean) {
    const index = ALPHABET.indexOf(char);
    if (index === -1) throw new Error("Secreto TOTP con caracteres inválidos");
    value = (value << 5) | index;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

/** Secreto nuevo de 160 bits, en base32 como lo piden las apps autenticadoras. */
export const generateSecret = () => base32Encode(randomBytes(20));

export const stepAt = (timeMs: number) => Math.floor(timeMs / 1000 / STEP_SECONDS);

/** Código de 6 dígitos para un paso de tiempo (HOTP, RFC 4226). */
export function codeForStep(secret: string, step: number): string {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const hmac = createHmac("sha1", base32Decode(secret)).update(counter).digest();
  // Truncado dinámico (RFC 4226, sección 5.3): 4 bytes desde el desplazamiento
  // que marca el último byte, sin el bit de signo.
  const offset = hmac.readUInt8(hmac.length - 1) & 0x0f;
  const binary = hmac.readUInt32BE(offset) & 0x7fffffff;
  return String(binary % 10 ** DIGITS).padStart(DIGITS, "0");
}

/**
 * Valida un código aceptando un paso antes y uno después (reloj del celular
 * desfasado hasta 30 s). Devuelve el paso usado, o null. Un código ya usado
 * (paso <= lastStep) se rechaza: así nadie reutiliza uno visto por encima del
 * hombro.
 */
export function verifyCode(
  secret: string,
  code: string,
  nowMs: number,
  lastStep: number
): number | null {
  if (!/^\d{6}$/.test(code)) return null;
  const now = stepAt(nowMs);
  for (const step of [now - 1, now, now + 1]) {
    if (step <= lastStep) continue;
    if (safeEqual(codeForStep(secret, step), code)) return step;
  }
  return null;
}

/** Dirección que la app autenticadora lee del código QR. */
export function otpauthUri(secret: string, account: string, issuer = "LaCASA"): string {
  const label = encodeURIComponent(`${issuer}:${account}`);
  const params = new URLSearchParams({
    secret,
    issuer,
    algorithm: "SHA1",
    digits: String(DIGITS),
    period: String(STEP_SECONDS),
  });
  return `otpauth://totp/${label}?${params.toString()}`;
}
