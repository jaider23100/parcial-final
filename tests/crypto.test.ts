import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { decrypt, encrypt, keyIdOf, parseKey, type Keyring } from "@/lib/security/crypto";

const v1 = randomBytes(32);
const v2 = randomBytes(32);
const keyring: Keyring = { active: "v1", keys: { v1 } };

describe("AES-256-GCM", () => {
  it("descifra lo que cifró", () => {
    const token = encrypt("usuario.apuestas@correo.co", "casa:1:usuario", keyring);
    expect(decrypt(token, "casa:1:usuario", keyring)).toBe("usuario.apuestas@correo.co");
  });

  it("no deja el texto original a la vista en el dato cifrado", () => {
    const token = encrypt("clave-super-secreta", "casa:1:clave", keyring);
    expect(token).not.toContain("clave-super-secreta");
  });

  it("produce un cifrado distinto cada vez, aunque el texto sea el mismo", () => {
    const a = encrypt("igual", "casa:1:clave", keyring);
    const b = encrypt("igual", "casa:1:clave", keyring);
    expect(a).not.toBe(b);
  });

  it("detecta si alguien altera un solo carácter del dato cifrado", () => {
    const token = encrypt("clave", "casa:1:clave", keyring);
    const parts = token.split(".");
    const data = parts[3];
    parts[3] = (data[0] === "A" ? "B" : "A") + data.slice(1);
    expect(() => decrypt(parts.join("."), "casa:1:clave", keyring)).toThrow();
  });

  it("falla si el dato cifrado se copia a otra fila (otro aad)", () => {
    const token = encrypt("clave", "casa:1:clave", keyring);
    expect(() => decrypt(token, "casa:2:clave", keyring)).toThrow();
  });

  it("sigue descifrando lo viejo después de rotar a una llave nueva", () => {
    const viejo = encrypt("clave", "casa:1:clave", keyring);
    const rotado: Keyring = { active: "v2", keys: { v1, v2 } };
    const nuevo = encrypt("clave", "casa:1:clave", rotado);
    expect(keyIdOf(nuevo)).toBe("v2");
    expect(decrypt(viejo, "casa:1:clave", rotado)).toBe("clave");
    expect(decrypt(nuevo, "casa:1:clave", rotado)).toBe("clave");
  });

  it("no descifra sin la llave correspondiente", () => {
    const token = encrypt("clave", "casa:1:clave", keyring);
    expect(() => decrypt(token, "casa:1:clave", { active: "v2", keys: { v2 } })).toThrow();
  });

  it("rechaza llaves que no midan 32 bytes", () => {
    expect(() => parseKey(randomBytes(16).toString("base64"))).toThrow();
    expect(parseKey(v1.toString("base64")).equals(v1)).toBe(true);
  });
});
