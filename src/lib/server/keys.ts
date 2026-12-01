import "server-only";
import { parseKey, type Keyring } from "@/lib/security/crypto";

/**
 * Las llaves viven en variables de entorno (archivo .env.local, que nunca sube
 * al repositorio). Se crean con `pnpm claves`. Formato:
 *   LACASA_DATA_KEYS=v1:<base64>,v2:<base64>
 *   LACASA_DATA_KEY_ACTIVE=v2
 */
let cached: Keyring | undefined;

export function dataKeyring(): Keyring {
  if (cached) return cached;
  const raw = process.env.LACASA_DATA_KEYS;
  const active = process.env.LACASA_DATA_KEY_ACTIVE;
  if (!raw || !active) {
    throw new Error(
      "Faltan las llaves de cifrado. Corre `pnpm claves` para crear .env.local y reinicia el servidor."
    );
  }
  const keys = new Map<string, Buffer>();
  for (const entry of raw.split(",")) {
    const [id, value] = entry.split(":");
    if (id && value) keys.set(id.trim(), parseKey(value.trim()));
  }
  if (!keys.has(active)) throw new Error(`La llave activa ${active} no está en LACASA_DATA_KEYS`);
  cached = { active, keys };
  return cached;
}
