import { DatabaseSync } from "node:sqlite";
import { beforeEach, describe, expect, it } from "vitest";

// LaCASA consulta la base siempre con parámetros (`?`), nunca pegando texto en
// el SQL. Esta prueba usa el mismo patrón que src/lib/server/ sobre una base en
// memoria y comprueba que una inyección se trata como texto, no como código.
const PAYLOADS = [
  "' OR '1'='1",
  "x' UNION SELECT clave_hash FROM usuarios--",
  "x'; DROP TABLE usuarios; --",
  "\" OR \"\"=\"",
];

let db: DatabaseSync;

beforeEach(() => {
  db = new DatabaseSync(":memory:");
  db.exec(`
    CREATE TABLE usuarios (id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE COLLATE NOCASE, clave_hash TEXT NOT NULL);
    INSERT INTO usuarios (email, clave_hash) VALUES ('ana@correo.com', 'hash-ana'), ('luis@correo.com', 'hash-luis');
  `);
});

const findUserByEmail = (email: string) => db.prepare("SELECT * FROM usuarios WHERE email = ?").get(email);

describe("consultas parametrizadas", () => {
  it.each(PAYLOADS)("una inyección en el correo no devuelve a nadie: %s", (payload) => {
    expect(findUserByEmail(payload)).toBeUndefined();
  });

  it("una inyección no borra ni cambia tablas", () => {
    findUserByEmail("x'; DROP TABLE usuarios; --");
    const { n } = db.prepare("SELECT COUNT(*) AS n FROM usuarios").get() as { n: number };
    expect(n).toBe(2);
  });

  it("el texto malicioso se guarda tal cual, como dato", () => {
    db.prepare("INSERT INTO usuarios (email, clave_hash) VALUES (?, ?)").run(PAYLOADS[0], "h");
    expect(findUserByEmail(PAYLOADS[0])).toMatchObject({ email: PAYLOADS[0] });
  });

  it("la consulta legítima sigue funcionando", () => {
    expect(findUserByEmail("ANA@correo.com")).toMatchObject({ email: "ana@correo.com" });
  });
});
