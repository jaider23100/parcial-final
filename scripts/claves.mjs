// Crea o rota las llaves de cifrado de LaCASA.
//   pnpm claves          crea .env.local con una llave v1 (si no existe ya)
//   pnpm claves --rotar  agrega una llave nueva, la activa y vuelve a cifrar
//                        con ella todos los datos guardados
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const ENV_PATH = path.join(process.cwd(), ".env.local");
const DB_PATH = path.join(process.cwd(), "data", "lacasa.db");
const newKey = () => randomBytes(32).toString("base64");

function readEnv() {
  if (!existsSync(ENV_PATH)) return {};
  return Object.fromEntries(
    readFileSync(ENV_PATH, "utf8")
      .split(/\r?\n/)
      .filter((line) => line && !line.startsWith("#") && line.includes("="))
      .map((line) => [line.slice(0, line.indexOf("=")), line.slice(line.indexOf("=") + 1)])
  );
}

function writeEnv(keys, active) {
  const lines = [
    "# Llaves de cifrado de LaCASA. NUNCA subir este archivo al repositorio.",
    "# Si se pierde, los datos cifrados (cuentas de casas, segundos factores) no se recuperan.",
    `LACASA_DATA_KEYS=${Object.entries(keys).map(([id, value]) => `${id}:${value}`).join(",")}`,
    `LACASA_DATA_KEY_ACTIVE=${active}`,
    "",
  ];
  writeFileSync(ENV_PATH, lines.join("\n"), { mode: 0o600 });
}

function parseKeys(raw) {
  return Object.fromEntries(raw.split(",").map((entry) => entry.split(":")));
}

// Mismo formato que src/lib/security/crypto.ts: versión.iv.etiqueta.cifrado
function decrypt(token, aad, keys) {
  const [id, iv, tag, data] = token.split(".");
  const decipher = createDecipheriv("aes-256-gcm", Buffer.from(keys[id], "base64"), Buffer.from(iv, "base64url"));
  decipher.setAAD(Buffer.from(aad));
  decipher.setAuthTag(Buffer.from(tag, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(data, "base64url")), decipher.final()]).toString("utf8");
}

function encrypt(plain, aad, keys, active) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", Buffer.from(keys[active], "base64"), iv);
  cipher.setAAD(Buffer.from(aad));
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return [active, iv.toString("base64url"), cipher.getAuthTag().toString("base64url"), data.toString("base64url")].join(".");
}

const env = readEnv();

if (!process.argv.includes("--rotar")) {
  if (env.LACASA_DATA_KEYS) {
    console.log("Ya existe .env.local con llaves. No se tocó nada.");
    process.exit(0);
  }
  writeEnv({ v1: newKey() }, "v1");
  console.log("Listo: .env.local creado con la llave v1. Reinicia el servidor si estaba corriendo.");
  process.exit(0);
}

if (!env.LACASA_DATA_KEYS) {
  console.error("No hay llaves que rotar. Corre primero `pnpm claves`.");
  process.exit(1);
}

const keys = parseKeys(env.LACASA_DATA_KEYS);
const next = `v${Math.max(...Object.keys(keys).map((id) => Number(id.slice(1)))) + 1}`;
keys[next] = newKey();

let reencrypted = 0;
if (existsSync(DB_PATH)) {
  const db = new DatabaseSync(DB_PATH);
  db.exec("BEGIN");
  try {
    for (const row of db.prepare("SELECT id, usuario_cifrado, clave_cifrada FROM casas").all()) {
      db.prepare("UPDATE casas SET usuario_cifrado = ?, clave_cifrada = ? WHERE id = ?").run(
        encrypt(decrypt(row.usuario_cifrado, `casa:${row.id}:usuario`, keys), `casa:${row.id}:usuario`, keys, next),
        encrypt(decrypt(row.clave_cifrada, `casa:${row.id}:clave`, keys), `casa:${row.id}:clave`, keys, next),
        row.id
      );
      reencrypted++;
    }
    for (const row of db.prepare("SELECT id, totp_secreto FROM usuarios WHERE totp_secreto IS NOT NULL").all()) {
      db.prepare("UPDATE usuarios SET totp_secreto = ? WHERE id = ?").run(
        encrypt(decrypt(row.totp_secreto, `usuario:${row.id}:totp`, keys), `usuario:${row.id}:totp`, keys, next),
        row.id
      );
      reencrypted++;
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    console.error("No se pudo volver a cifrar; no se cambió nada.", error.message);
    process.exit(1);
  }
}

writeEnv(keys, next);
console.log(`Llave ${next} creada y activa. Datos vueltos a cifrar: ${reencrypted}. Reinicia el servidor.`);
console.log("Las llaves anteriores se conservan para poder leer respaldos viejos.");
