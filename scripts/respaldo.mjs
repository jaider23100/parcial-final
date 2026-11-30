// Respaldo de la base de LaCASA, comprobado.
//   pnpm respaldo   copia la base a data/respaldos/, verifica que la copia
//                   abre y está íntegra, y conserva solo las 14 más recientes
// Programarlo una vez al día (Programador de tareas de Windows o cron).
// Ojo: los datos sensibles van cifrados, así que el respaldo sirve solo con
// las llaves de .env.local. Guarda las dos cosas, en lugares distintos.
import { existsSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "lacasa.db");
const BACKUP_DIR = path.join(DATA_DIR, "respaldos");
const KEEP = 14;

if (!existsSync(DB_PATH)) {
  console.error("No hay base que respaldar todavía.");
  process.exit(1);
}
mkdirSync(BACKUP_DIR, { recursive: true });

const stamp = new Date().toISOString().replace(/[-:]/g, "").replace("T", "-").slice(0, 15);
const target = path.join(BACKUP_DIR, `lacasa-${stamp}.db`);

// VACUUM INTO copia una base consistente aunque LaCASA esté funcionando.
const source = new DatabaseSync(DB_PATH);
source.exec(`VACUUM INTO '${target.replaceAll("'", "''")}'`);
const expected = source.prepare("SELECT COUNT(*) AS n FROM usuarios").get().n;
source.close();

// Un respaldo que nunca se abrió no es un respaldo: se verifica aquí mismo.
const copy = new DatabaseSync(target, { readOnly: true });
const integrity = copy.prepare("PRAGMA integrity_check").get().integrity_check;
const restored = copy.prepare("SELECT COUNT(*) AS n FROM usuarios").get().n;
copy.close();
if (integrity !== "ok" || restored !== expected) {
  console.error(`El respaldo salió dañado (integridad: ${integrity}, usuarios ${restored}/${expected}). Se borró.`);
  rmSync(target);
  process.exit(1);
}

const old = readdirSync(BACKUP_DIR)
  .filter((name) => /^lacasa-.*\.db$/.test(name))
  .sort()
  .reverse()
  .slice(KEEP);
for (const name of old) rmSync(path.join(BACKUP_DIR, name));

const kb = Math.round(statSync(target).size / 1024);
console.log(`Respaldo listo y verificado: ${path.relative(process.cwd(), target)} (${kb} KB, ${restored} usuarios).`);
if (old.length) console.log(`Se borraron ${old.length} respaldos viejos; quedan los ${KEEP} más recientes.`);
