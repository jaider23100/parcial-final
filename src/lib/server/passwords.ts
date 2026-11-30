import "server-only";
import { hash, verify } from "@node-rs/argon2";

/**
 * Argon2id con los parámetros mínimos que recomienda OWASP: 19 MiB de memoria,
 * 2 pasadas. Cada hash lleva su propia sal aleatoria adentro.
 */
const OPTIONS = { memoryCost: 19456, timeCost: 2, parallelism: 1 };

export const hashPassword = (password: string) => hash(password, OPTIONS);

// Hash de una contraseña que nadie tiene. Cuando el correo no existe se
// verifica contra este, para tardar lo mismo: así el tiempo de respuesta no
// revela qué correos están registrados.
let decoy: Promise<string> | undefined;

export async function verifyPassword(storedHash: string | null, password: string): Promise<boolean> {
  if (!storedHash) {
    decoy ??= hash("correo-que-no-existe", OPTIONS);
    await verify(await decoy, password);
    return false;
  }
  try {
    return await verify(storedHash, password);
  } catch {
    return false;
  }
}
