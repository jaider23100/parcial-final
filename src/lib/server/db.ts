import "server-only";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

/** Carpeta de datos del servidor: base, registros y respaldos. Fuera de Git. */
export const DATA_DIR = path.join(process.cwd(), "data");
export const DB_PATH = path.join(DATA_DIR, "lacasa.db");

/**
 * Migraciones en orden. La base guarda en `user_version` hasta cuál aplicó;
 * un cambio de esquema futuro se agrega al final, nunca se edita uno viejo.
 */
const MIGRATIONS = [
  `
  CREATE TABLE usuarios (
    id                INTEGER PRIMARY KEY,
    email             TEXT NOT NULL UNIQUE COLLATE NOCASE,
    nombre            TEXT NOT NULL,
    clave_hash        TEXT NOT NULL,
    rol               TEXT NOT NULL DEFAULT 'usuario' CHECK (rol IN ('usuario', 'admin')),
    totp_secreto      TEXT,
    totp_activo       INTEGER NOT NULL DEFAULT 0,
    totp_ultimo_paso  INTEGER NOT NULL DEFAULT 0,
    consentimiento_at TEXT NOT NULL,
    creado_at         TEXT NOT NULL
  );

  CREATE TABLE sesiones (
    id_hash    TEXT PRIMARY KEY,
    usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    creada_at  TEXT NOT NULL,
    expira_at  TEXT NOT NULL,
    mfa_at     TEXT,
    ip         TEXT,
    agente     TEXT
  );

  CREATE TABLE casas (
    id              INTEGER PRIMARY KEY,
    usuario_id      INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    casa            TEXT NOT NULL,
    usuario_cifrado TEXT NOT NULL,
    clave_cifrada   TEXT NOT NULL,
    creada_at       TEXT NOT NULL
  );

  CREATE TABLE limites (
    usuario_id       INTEGER PRIMARY KEY REFERENCES usuarios(id) ON DELETE CASCADE,
    perdida_max_mes  INTEGER NOT NULL,
    apuestas_max_dia INTEGER NOT NULL,
    actualizado_at   TEXT NOT NULL
  );

  -- Registro de seguridad. Sin llave foránea a propósito: el rastro se
  -- conserva aunque la cuenta se elimine (sus datos personales se anonimizan).
  CREATE TABLE eventos (
    id         INTEGER PRIMARY KEY,
    at         TEXT NOT NULL,
    tipo       TEXT NOT NULL,
    nivel      TEXT NOT NULL CHECK (nivel IN ('info', 'aviso', 'alerta', 'critico')),
    usuario_id INTEGER,
    email      TEXT,
    ip         TEXT,
    detalle    TEXT
  );
  CREATE INDEX eventos_por_fecha ON eventos(at);
  CREATE INDEX eventos_por_tipo ON eventos(tipo, at);
  `,
];

function migrate(db: DatabaseSync) {
  const { user_version: current } = db.prepare("PRAGMA user_version").get() as {
    user_version: number;
  };
  for (let version = current; version < MIGRATIONS.length; version++) {
    db.exec("BEGIN");
    try {
      db.exec(MIGRATIONS.at(version)!);
      db.exec(`PRAGMA user_version = ${version + 1}`);
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }
}

// En desarrollo Next recarga los módulos; guardar la conexión en globalThis
// evita abrir una nueva en cada recarga.
const holder = globalThis as unknown as { lacasaDb?: DatabaseSync };

export function db(): DatabaseSync {
  if (holder.lacasaDb) return holder.lacasaDb;
  mkdirSync(DATA_DIR, { recursive: true });
  const connection = new DatabaseSync(DB_PATH);
  connection.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
  migrate(connection);
  holder.lacasaDb = connection;
  return connection;
}

export const nowIso = () => new Date().toISOString();
