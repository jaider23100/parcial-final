/**
 * Validación de entradas. Funciones puras: reciben el valor ya leído del
 * cuerpo de la petición y devuelven el problema, o null si sirve. Las rutas
 * de la API las usan antes de tocar la base; las pruebas de tests/ las
 * alimentan con entradas maliciosas.
 */

// Palabras de letras de cualquier idioma, unidas por un espacio, apóstrofo,
// punto o guion (o un punto y un espacio, como en "O. Ruiz"). Así no caben
// signos de HTML, caracteres de control ni secuencias como "--" o "'--".
const NAME_PATTERN = /^[\p{L}\p{M}]+(?:(?:[' -]|\. ?)[\p{L}\p{M}]+)*\.?$/u;

export const EMAIL_PATTERN = /^[^\s@<>"'`;()]+@[^\s@<>"'`;()]+\.[^\s@<>"'`;()]{2,}$/;

// Caracteres de control: ni saltos de línea ni nulos dentro de un dato.
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/;

export const KNOWN_HOUSES = ["Betplay", "Wplay", "Rushbet", "Codere", "Betano", "Yajuego", "Otra"] as const;

export function nameProblem(name: string): string | null {
  if (name.length < 2 || name.length > 80) return "Escribe tu nombre (2 a 80 caracteres).";
  if (!NAME_PATTERN.test(name)) return "El nombre solo puede tener letras, espacios, puntos, apóstrofos y guiones.";
  return null;
}

export function emailProblem(email: string): string | null {
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) return "Ese correo no es válido.";
  return null;
}

export function houseProblem(house: string, username: string, password: string): string | null {
  if (!(KNOWN_HOUSES as readonly string[]).includes(house)) return "Elige una casa de la lista.";
  if (username.length < 3 || username.length > 120 || CONTROL_CHARS.test(username)) {
    return "Escribe el usuario de esa casa.";
  }
  if (password.length < 4 || password.length > 200 || CONTROL_CHARS.test(password)) {
    return "Escribe la contraseña de esa casa.";
  }
  return null;
}

export const LOSS_RANGE = { min: 10_000, max: 50_000_000 };
export const BETS_RANGE = { min: 1, max: 50 };

export function limitsProblem(loss: number, bets: number): string | null {
  if (!Number.isInteger(loss) || loss < LOSS_RANGE.min || loss > LOSS_RANGE.max) {
    return "La pérdida máxima debe estar entre $10.000 y $50.000.000.";
  }
  if (!Number.isInteger(bets) || bets < BETS_RANGE.min || bets > BETS_RANGE.max) {
    return "Las apuestas por día deben estar entre 1 y 50.";
  }
  return null;
}

/** Identificador numérico de una ruta como /api/casas/[id]. Solo enteros positivos. */
export function parseId(raw: string): number | null {
  if (!/^[1-9]\d{0,9}$/.test(raw)) return null;
  return Number(raw);
}
