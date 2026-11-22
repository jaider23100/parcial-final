import { EDGE_ROWS, type EdgeRow } from "./mock-data";

export type Range = "hoy" | "48h" | "semana";

/**
 * Ocupa el lugar de la llamada al servidor que todavía no existe: tarda un poco
 * y devuelve los datos inventados. Cuando haya backend, solo cambia el cuerpo de
 * esta función — la pantalla ya sabe esperar, mostrar y quedarse vacía.
 */
export function fetchEdgeRows(range: Range): Promise<EdgeRow[]> {
  // Todo lo inventado es de hoy; los otros rangos devuelven lo mismo por ahora.
  const delay = range === "hoy" ? 450 : 750;
  return new Promise((resolve) => {
    setTimeout(() => resolve(EDGE_ROWS), delay);
  });
}
