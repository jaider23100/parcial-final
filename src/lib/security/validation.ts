/**
 * Validación de entradas. Funciones puras: reciben el valor ya leído del
 * cuerpo de la petición y devuelven el problema, o null si sirve. Las rutas
 * de la API las usan antes de tocar la base; las pruebas de tests/ las
 * alimentan con entradas maliciosas.
 */

// Un nombre son palabras de letras de cualquier idioma, unidas por un espacio,
// apóstrofo, punto o guion (o un punto y un espacio, como en "O. Ruiz"). Así no
// caben signos de HTML, caracteres de control ni secuencias como "--" o "'--".
// Se revisa con expresiones simples, sin cuantificadores anidados (ReDoS).
const NAME_CHARS = /^[\p{L}\p{M}' .-]+$/u;
const STARTS_WITH_LETTER = /^[\p{L}\p{M}]/u;
const ENDS_WELL = /[\p{L}\p{M}.]$/u;
const DOUBLE_SEPARATOR = /[' .-]{2}/;

function isWellFormedName(name: string): boolean {
  if (!NAME_CHARS.test(name) || !STARTS_WITH_LETTER.test(name) || !ENDS_WELL.test(name)) return false;
  return !DOUBLE_SEPARATOR.test(name.replaceAll(". ", "."));
}

// Caracteres que no van en un correo: espacios, una segunda arroba y signos
// que sirven para inyectar HTML o SQL.
const EMAIL_FORBIDDEN = /[\s@<>"'`;()]/;

// Caracteres de control: ni saltos de línea ni nulos dentro de un dato.
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/;

export const KNOWN_HOUSES = ["Betplay", "Wplay", "Rushbet", "Codere", "Betano", "Yajuego", "Otra"] as const;

export function nameProblem(name: string): string | null {
  if (name.length < 2 || name.length > 80) return "Escribe tu nombre (2 a 80 caracteres).";
  if (!isWellFormedName(name)) return "El nombre solo puede tener letras, espacios, puntos, apóstrofos y guiones.";
  return null;
}

/**
 * usuario@dominio.tld. Se revisa por partes en vez de con una sola expresión
 * regular, que con un correo largo y mal formado podía tardar demasiado (ReDoS).
 */
export function emailProblem(email: string): string | null {
  const invalid = "Ese correo no es válido.";
  if (email.length > 254) return invalid;
  const at = email.indexOf("@");
  const local = email.slice(0, at);
  const domain = email.slice(at + 1);
  const dot = domain.lastIndexOf(".");
  if (at < 1 || dot < 1 || domain.length - dot - 1 < 2) return invalid;
  if (EMAIL_FORBIDDEN.test(local) || EMAIL_FORBIDDEN.test(domain)) return invalid;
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
