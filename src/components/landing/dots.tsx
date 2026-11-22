/**
 * 60 puntos: los encendidos son las veces que gana de cada 100.
 *
 * El patrón es pseudoaleatorio pero con semilla fija: así el servidor y el
 * navegador dibujan exactamente los mismos puntos y no hace falta esperar al
 * cliente para pintarlos.
 */
const PATTERN = (() => {
  let seed = 0x9e3779b9;
  return Array.from({ length: 60 }, () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296 < 0.46;
  });
})();

export function Dots() {
  return (
    <div className="dots">
      {PATTERN.map((on, i) => (
        <i key={i} className={on ? "on" : undefined} />
      ))}
    </div>
  );
}
