/**
 * Formato colombiano sin depender de Intl: el servidor y el navegador tienen
 * que producir exactamente el mismo texto o React se queja al hidratar.
 */

/** "1234567" → "1.234.567". Sin expresiones regulares con retroceso. */
function thousands(digits: string): string {
  const sign = digits.startsWith("-") ? "-" : "";
  const body = sign ? digits.slice(1) : digits;
  const groups: string[] = [];
  for (let end = body.length; end > 0; end -= 3) groups.unshift(body.slice(Math.max(0, end - 3), end));
  return sign + groups.join(".");
}

/** 2.45 → "2,45" */
export const odds = (n: number) => n.toFixed(2).replace(".", ",");

/** 13.2 → "13,2 %" */
export const pct1 = (n: number) => `${n.toFixed(1).replace(".", ",")} %`;

/** Como pct1, pero sin decimal cuando es redondo: 2 → "2 %" · 13.2 → "13,2 %" */
export const pct = (n: number) => (Number.isInteger(n) ? `${n} %` : pct1(n));

/** 46000 → "$46.000" */
export const money = (n: number) => `$${thousands(Math.round(n).toString())}`;

/** 10000 → "10.000" */
export const count = (n: number) => thousands(Math.round(n).toString());

/** 13.2 → "▲ 13,2 %" · -6.4 → "▼ 6,4 %" */
export const edge = (n: number) => `${n >= 0 ? "▲" : "▼"} ${pct1(Math.abs(n))}`;
