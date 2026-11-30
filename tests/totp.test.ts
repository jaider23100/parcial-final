import { describe, expect, it } from "vitest";
import {
  base32Decode,
  base32Encode,
  codeForStep,
  generateSecret,
  otpauthUri,
  stepAt,
  verifyCode,
} from "@/lib/security/totp";

// Vectores oficiales de la norma RFC 6238 (secreto ASCII "12345678901234567890").
// La norma publica códigos de 8 dígitos; los de 6 son sus últimos 6.
const RFC_SECRET = base32Encode(Buffer.from("12345678901234567890"));

describe("TOTP (RFC 6238)", () => {
  it.each([
    [59, "287082"],
    [1111111109, "081804"],
    [1234567890, "005924"],
    [2000000000, "279037"],
  ])("en el segundo %i da el código %s", (seconds, expected) => {
    expect(codeForStep(RFC_SECRET, stepAt(seconds * 1000))).toBe(expected);
  });

  it("acepta el código vigente y uno de 30 s de desfase", () => {
    const secret = generateSecret();
    const now = Date.now();
    const step = stepAt(now);
    expect(verifyCode(secret, codeForStep(secret, step), now, 0)).toBe(step);
    expect(verifyCode(secret, codeForStep(secret, step - 1), now, 0)).toBe(step - 1);
  });

  it("rechaza un código de hace más de un minuto", () => {
    const secret = generateSecret();
    const now = Date.now();
    expect(verifyCode(secret, codeForStep(secret, stepAt(now) - 3), now, 0)).toBeNull();
  });

  it("rechaza reutilizar un código ya usado", () => {
    const secret = generateSecret();
    const now = Date.now();
    const code = codeForStep(secret, stepAt(now));
    const used = verifyCode(secret, code, now, 0)!;
    expect(verifyCode(secret, code, now, used)).toBeNull();
  });

  it("rechaza lo que no sean 6 dígitos", () => {
    expect(verifyCode(generateSecret(), "12a456", Date.now(), 0)).toBeNull();
    expect(verifyCode(generateSecret(), "12345", Date.now(), 0)).toBeNull();
  });

  it("codifica y decodifica base32 sin pérdida", () => {
    const raw = Buffer.from("LaCASA siempre gana");
    expect(base32Decode(base32Encode(raw)).equals(raw)).toBe(true);
  });

  it("arma la dirección otpauth que leen las apps autenticadoras", () => {
    const uri = otpauthUri("JBSWY3DPEHPK3PXP", "ana@correo.co");
    expect(uri.startsWith("otpauth://totp/LaCASA%3Aana%40correo.co?")).toBe(true);
    expect(uri).toContain("secret=JBSWY3DPEHPK3PXP");
  });
});
