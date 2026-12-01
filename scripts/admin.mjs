// Da o quita el rol de administrador. Se corre en el servidor, nunca desde la web:
//   pnpm admin ana@correo.co           la vuelve administradora
//   pnpm admin ana@correo.co --quitar  la deja como usuaria normal
import { appendFileSync, existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const DB_PATH = path.join(process.cwd(), "data", "lacasa.db");
const email = process.argv[2]?.trim().toLowerCase();
const role = process.argv.includes("--quitar") ? "usuario" : "admin";

if (!email || !email.includes("@")) {
  console.error("Uso: pnpm admin <correo> [--quitar]");
  process.exit(1);
}
if (!existsSync(DB_PATH)) {
  console.error("Todavía no existe la base. Arranca LaCASA y crea la cuenta primero.");
  process.exit(1);
}

const db = new DatabaseSync(DB_PATH);
const user = db.prepare("SELECT id FROM usuarios WHERE email = ?").get(email);
if (!user) {
  console.error(`No hay ninguna cuenta con el correo ${email}.`);
  process.exit(1);
}
db.prepare("UPDATE usuarios SET rol = ? WHERE id = ?").run(role, user.id);
const at = new Date().toISOString();
db.prepare(
  "INSERT INTO eventos (at, tipo, nivel, usuario_id, email, ip, detalle) VALUES (?, 'cambio_de_rol', 'aviso', ?, ?, 'consola', ?)"
).run(at, user.id, email, JSON.stringify({ rol: role }));
// Mismo formato que src/lib/server/audit.ts, para que Wazuh (regla 100120) lo vea.
const logDir = path.join(process.cwd(), "data", "logs");
mkdirSync(logDir, { recursive: true });
appendFileSync(
  path.join(logDir, "seguridad.jsonl"),
  JSON.stringify({
    timestamp: at,
    app: "lacasa",
    event: "cambio_de_rol",
    level: "aviso",
    user_id: user.id,
    email,
    srcip: "consola",
    detail: { rol: role },
  }) + "\n"
);
console.log(`${email} ahora tiene el rol: ${role}. Basta con recargar la página.`);
