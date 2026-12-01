/**
 * Validación de entradas. Funciones puras: reciben el valor ya leído del
 * cuerpo de la petición y devuelven el problema, o null si sirve.
 */

// Letras de cualquier idioma, espacios, apóstrofo, punto y guion. Nada de
// signos que sirvan para inyectar HTML o caracteres de control.
const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M}' .-]*$/u;

export function nameProblem(name: string): string | null {
  if (name.length < 2 || name.length > 80) return "Escribe tu nombre (2 a 80 caracteres).";
  if (!NAME_PATTERN.test(name)) return "El nombre solo puede tener letras, espacios, puntos, apóstrofos y guiones.";
  return null;
}
