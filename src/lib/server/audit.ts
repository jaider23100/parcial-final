import "server-only";
import { appendFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { DATA_DIR, db, nowIso } from "./db";

export type Level = "info" | "aviso" | "alerta" | "critico";

export type EventType =
  | "registro"
  | "inicio_sesion"
  | "inicio_fallido"
  | "bloqueo_por_intentos"
  | "intento_bloqueado"
  | "mfa_activado"
  | "mfa_fallido"
  | "mfa_correcto"
  | "cierre_sesion"
  | "casa_conectada"
  | "casa_eliminada"
  | "limites_cambiados"
  | "limites_rechazado"
  | "acceso_denegado"
  | "origen_invalido"
  | "cuenta_eliminada"
  | "datos_consultados"
  | "datos_actualizados"
  | "cambio_de_rol"
  | "honeypot_ruta"
  | "honeypot_credencial";

export type AuditEntry = {
  type: EventType;
  level: Level;
  userId?: number | null;
  email?: string | null;
  ip?: string | null;
  detail?: Record<string, unknown>;
};

const LOG_DIR = path.join(DATA_DIR, "logs");
/** Un JSON por línea: el formato que Wazuh/OSSEC leen con `log_format json`. */
export const SECURITY_LOG = path.join(LOG_DIR, "seguridad.jsonl");

/**
 * Anota un evento de seguridad. Nunca recibe contraseñas ni códigos: solo qué
 * pasó, a quién, desde dónde y cuándo.
 */
export function audit(entry: AuditEntry): void {
  const at = nowIso();
  const detail = entry.detail ? JSON.stringify(entry.detail) : null;
  db()
    .prepare(
      "INSERT INTO eventos (at, tipo, nivel, usuario_id, email, ip, detalle) VALUES (?, ?, ?, ?, ?, ?, ?)"
    )
    .run(at, entry.type, entry.level, entry.userId ?? null, entry.email ?? null, entry.ip ?? null, detail);

  // LOG_DIR y SECURITY_LOG son constantes de este módulo, no datos del usuario.
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  mkdirSync(LOG_DIR, { recursive: true });
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  appendFileSync(
    SECURITY_LOG,
    JSON.stringify({
      timestamp: at,
      app: "lacasa",
      event: entry.type,
      level: entry.level,
      user_id: entry.userId ?? null,
      email: entry.email ?? null,
      srcip: entry.ip ?? null,
      detail: entry.detail ?? null,
    }) + "\n"
  );
}

export type StoredEvent = {
  id: number;
  at: string;
  tipo: EventType;
  nivel: Level;
  usuario_id: number | null;
  email: string | null;
  ip: string | null;
  detalle: string | null;
};

export function recentEvents(limit = 100): StoredEvent[] {
  return db()
    .prepare("SELECT * FROM eventos ORDER BY id DESC LIMIT ?")
    .all(limit) as StoredEvent[];
}

/** Fallos de inicio de sesión recientes para un correo o una dirección IP. */
export function recentLoginFailures(email: string, ip: string, sinceIso: string): Date[] {
  const rows = db()
    .prepare(
      "SELECT at FROM eventos WHERE tipo = 'inicio_fallido' AND at >= ? AND (email = ? OR ip = ?)"
    )
    .all(sinceIso, email, ip) as { at: string }[];
  return rows.map((row) => new Date(row.at));
}
