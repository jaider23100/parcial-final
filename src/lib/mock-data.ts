/**
 * Datos inventados, coherentes entre pantallas: la misma apuesta aparece en el
 * panel, en la cartera y en las alertas. Cuando exista el backend, este archivo
 * es lo único que hay que reemplazar por llamadas reales.
 */

export type TickerItem = {
  match: string;
  odds: string;
  verdict: string;
  good: boolean;
};

export const TICKER: TickerItem[] = [
  { match: "GIRONA — BETIS", odds: "2,45", verdict: "SÍ, BUENA", good: true },
  { match: "ATALANTA — ROMA", odds: "1,88", verdict: "SÍ, BUENA", good: true },
  { match: "BRENTFORD — FULHAM", odds: "1,72", verdict: "SÍ, JUSTA", good: true },
  { match: "AMÉRICA — CHIVAS", odds: "3,40", verdict: "AJUSTADA", good: false },
  { match: "BOCA — RIVER", odds: "2,05", verdict: "AJUSTADA", good: false },
  { match: "NACIONAL — MILLONARIOS", odds: "3,10", verdict: "NI LA MIRES", good: false },
  { match: "PALMEIRAS — FLAMENGO", odds: "2,62", verdict: "SÍ, BUENA", good: true },
  { match: "COLO-COLO — U. DE CHILE", odds: "2,90", verdict: "AJUSTADA", good: false },
];

export type PreviewRow = {
  match: string;
  detail: string;
  pays: string;
  prob: string;
  verdict: string;
  good: boolean;
};

export const PREVIEW_ROWS: PreviewRow[] = [
  {
    match: "Girona — Real Betis",
    detail: "GANA EL GIRONA · 21:00",
    pays: "Paga 2,45",
    prob: "46 %",
    verdict: "Sí, buena",
    good: true,
  },
  {
    match: "Atalanta — Roma",
    detail: "MÁS DE 2,5 GOLES · 20:45",
    pays: "Paga 1,88",
    prob: "59 %",
    verdict: "Sí, buena",
    good: true,
  },
  {
    match: "Brentford — Fulham",
    detail: "MARCAN LOS DOS · 16:00",
    pays: "Paga 1,72",
    prob: "62 %",
    verdict: "Sí, ajustada",
    good: true,
  },
  {
    match: "Nacional — Millonarios",
    detail: "GANA MILLONARIOS · 13:30",
    pays: "Paga 3,10",
    prob: "30 %",
    verdict: "Ni la mires",
    good: false,
  },
];

/** Una fila de la tabla del panel: un mercado con su ventaja frente a la casa. */
export type EdgeRow = {
  id: string;
  match: string;
  league: string;
  time: string;
  market: string;
  odds: number;
  /** De cada 100 veces que el modelo dice que pasa. */
  prob: number;
  /** Lo mismo, pero según la cuota de la casa. */
  implied: number;
  /** Ventaja en %: positiva a favor tuyo, negativa en contra. */
  edge: number;
  /** Null = descartada, no se juega. */
  stake: number | null;
  tier: "good" | "thin" | "off";
};

export const EDGE_ROWS: EdgeRow[] = [
  {
    id: "gir-bet",
    match: "Girona — Real Betis",
    league: "LaLiga",
    time: "21:00",
    market: "Gana el Girona",
    odds: 2.45,
    prob: 46,
    implied: 41,
    edge: 13.2,
    stake: 46000,
    tier: "good",
  },
  {
    id: "ata-rom",
    match: "Atalanta — Roma",
    league: "Serie A",
    time: "20:45",
    market: "Más de 2,5 goles",
    odds: 1.88,
    prob: 59,
    implied: 53,
    edge: 10.7,
    stake: 60000,
    tier: "good",
  },
  {
    id: "bre-ful",
    match: "Brentford — Fulham",
    league: "Premier",
    time: "16:00",
    market: "Marcan los dos",
    odds: 1.72,
    prob: 62,
    implied: 58,
    edge: 7.3,
    stake: 50000,
    tier: "good",
  },
  {
    id: "ame-chi",
    match: "América — Chivas",
    league: "Liga MX",
    time: "18:30",
    market: "Empate",
    odds: 3.4,
    prob: 31,
    implied: 29,
    edge: 5.4,
    stake: 12000,
    tier: "thin",
  },
  {
    id: "boc-riv",
    match: "Boca — River",
    league: "Liga Profesional",
    time: "15:00",
    market: "Menos de 2,5 goles",
    odds: 2.05,
    prob: 50,
    implied: 49,
    edge: 2.7,
    stake: 12000,
    tier: "thin",
  },
  {
    id: "nac-mil",
    match: "Nacional — Millonarios",
    league: "Liga BetPlay",
    time: "13:30",
    market: "Gana Millonarios",
    odds: 3.1,
    prob: 30,
    implied: 32,
    edge: -6.4,
    stake: null,
    tier: "off",
  },
];

/** Cuántos goles caen en Girona — Real Betis, según el modelo. */
export const GOALS_DISTRIBUTION = [
  { label: "0 goles", pct: 6, width: 24 },
  { label: "1 gol", pct: 16, width: 62 },
  { label: "2 goles", pct: 23, width: 89 },
  { label: "3 goles", pct: 24, width: 100 },
  { label: "4 goles", pct: 17, width: 66 },
  { label: "5 o más", pct: 14, width: 41 },
];

/** Lo que paga cada casa por el mismo partido. */
export const HOUSE_ODDS = [
  { house: "Casa A", home: 2.45, draw: 3.4, away: 2.95, vig: 3.9, edge: 13.2, best: true, tone: "on" as const },
  { house: "Casa B", home: 2.38, draw: 3.45, away: 3.0, vig: 4.2, edge: 10.0, best: false, tone: "out" as const },
  { house: "Casa C", home: 2.35, draw: 3.3, away: 3.05, vig: 4.6, edge: 8.6, best: false, tone: "out" as const },
  { house: "Casa D", home: 2.3, draw: 3.35, away: 3.1, vig: 4.8, edge: 6.3, best: false, tone: "out" as const },
  { house: "Casa E", home: 2.2, draw: 3.25, away: 3.2, vig: 5.7, edge: 1.6, best: false, tone: "off" as const },
];

/** El explorador de mercados del día. */
export const MARKET_LIST = [
  { league: "LaLiga · 34", match: "Girona — Real Betis", note: "3 mercados con ventaja · el mejor, gana el Girona", edge: 13.2, tone: "on" as const, reviewed: true },
  { league: "Liga MX · 27", match: "América — Chivas", note: "1 mercado con ventaja · empate", edge: 5.4, tone: "out" as const, reviewed: true },
  { league: "Serie A · 28", match: "Atalanta — Roma", note: "2 mercados con ventaja · más de 2,5 goles", edge: 10.7, tone: "on" as const, reviewed: true },
  { league: "Premier · 31", match: "Brentford — Fulham", note: "1 mercado con ventaja · marcan los dos", edge: 7.3, tone: "on" as const, reviewed: true },
  { league: "Liga Profesional · 26", match: "Boca — River", note: "1 mercado ajustado · menos de 2,5 goles", edge: 2.7, tone: "out" as const, reviewed: true },
  { league: "Liga BetPlay · 18", match: "Nacional — Millonarios", note: "Ninguno con ventaja · te pagan por debajo", edge: -6.4, tone: "off" as const, reviewed: false },
  { league: "Bundesliga · 29", match: "Leverkusen — Wolfsburgo", note: "Ninguno con ventaja", edge: -2.1, tone: "off" as const, reviewed: false },
  { league: "Brasileirão · 22", match: "Palmeiras — Flamengo", note: "1 mercado con ventaja · gana Palmeiras", edge: 8.9, tone: "on" as const, reviewed: true },
];

export const ACTIVE_BETS = [
  { match: "Girona — Real Betis", when: "Hoy 21:00", market: "Gana el Girona", stake: 46000, odds: 2.45, payout: 113000, state: "Sin empezar", live: true },
  { match: "Atalanta — Roma", when: "Hoy 20:45", market: "Más de 2,5", stake: 60000, odds: 1.88, payout: 113000, state: "Sin empezar", live: true },
  { match: "Brentford — Fulham", when: "Hoy 16:00", market: "Marcan los dos", stake: 50000, odds: 1.72, payout: 86000, state: "En juego 1—0", live: false },
  { match: "Palmeiras — Flamengo", when: "Ayer 21:15", market: "Gana Palmeiras", stake: 38000, odds: 2.62, payout: 100000, state: "Esperando pago", live: false },
];

export const CLOSED_BETS = [
  { match: "Milan — Inter", detail: "Menos de 3,5 · puso $32.000 a 1,95", result: 31000 },
  { match: "Cruz Azul — Pumas", detail: "Empate · puso $19.000 a 3,20", result: -19000 },
  { match: "Racing — Independiente", detail: "Gana Racing · puso $52.000 a 2,10", result: 59000 },
  { match: "Peñarol — Nacional", detail: "Marcan los dos · puso $41.000 a 1,80", result: -41000 },
];

export const MONEY_BY_LEAGUE = [
  { left: "LaLiga", right: "$265.000", width: 80 },
  { left: "Serie A", right: "$178.000", width: 54 },
  { left: "Premier", right: "$160.000", width: 48 },
  { left: "Otras", right: "$157.000", width: 47 },
];

export const CALIBRATION = [
  { left: "Dijo 20 %", right: "pasó 19 %", width: 19 },
  { left: "Dijo 40 %", right: "pasó 41 %", width: 41 },
  { left: "Dijo 60 %", right: "pasó 58 %", width: 58 },
  { left: "Dijo 80 %", right: "pasó 79 %", width: 79 },
];

export const HOUSES = [
  { name: "Casa A", state: "Conectada", on: true, note: "Actualizada hace 12 s · comisión media 3,9 %", balance: "$514.000", active: true },
  { name: "Casa B", state: "Conectada", on: true, note: "Actualizada hace 14 s · comisión media 4,2 %", balance: "$357.000", active: true },
  { name: "Casa C", state: "Conectada", on: true, note: "Actualizada hace 11 s · comisión media 4,6 %", balance: "$174.000", active: true },
  { name: "Casa D", state: "Límite", on: false, note: "Te limitó el monto máximo a $20.000 — pasa cuando ganas", balance: "$75.000", active: true },
  { name: "Casa E", state: "Pausada", on: false, note: "Comisión 5,7 %, la más cara. Desactivada por ti", balance: "$0", active: false },
];

export const MODEL_VERSIONS = [
  { version: "v4.2", kind: "Poisson bivariante", trained: "1 sep 2026", matches: "86.400", hit: "61,4 %", calib: "0,97", state: "Activa", on: true },
  { version: "v4.1", kind: "Poisson bivariante", trained: "2 ago 2026", matches: "82.100", hit: "60,1 %", calib: "0,94", state: "Anterior", on: false },
  { version: "v4.0", kind: "Poisson simple", trained: "4 jul 2026", matches: "78.900", hit: "58,8 %", calib: "0,91", state: "Archivada", on: false },
  { version: "v3.6", kind: "Elo + goles", trained: "2 may 2026", matches: "61.200", hit: "56,2 %", calib: "0,88", state: "Archivada", on: false },
];

export const ALERT_RULES = [
  { title: "Ventaja por encima del 8 %", note: "En cualquier liga · avisar al celular", on: true },
  { title: "La cuota se mueve más de un 5 %", note: "Solo en partidos que ya tengo apostados", on: true },
  { title: "LaLiga y Premier, cualquier ventaja", note: "Resumen una vez al día a las 10:00", on: true },
  { title: "Una casa te limita el monto", note: "Aviso inmediato", on: false },
];

export const ALERTS_TODAY = [
  { time: "09:12", match: "Girona — Real Betis", note: "Ventaja del 13,2 %, por encima de tu 8 %", edge: 13.2, tone: "on" as const },
  { time: "11:40", match: "Atalanta — Roma", note: "Ventaja del 10,7 % en más de 2,5 goles", edge: 10.7, tone: "on" as const },
  { time: "14:05", match: "Palmeiras — Flamengo", note: "La cuota bajó de 2,80 a 2,62 con tu dinero dentro", edge: -6.4, tone: "out" as const },
];

/** Cómo se movió la cuota de Girona — Real Betis en 7 días. */
export const ODDS_HISTORY = [
  { y: 28, v: "2,60", d: "1 sep · al abrir" },
  { y: 34, v: "2,57", d: "2 sep" },
  { y: 30, v: "2,59", d: "3 sep" },
  { y: 48, v: "2,52", d: "4 sep" },
  { y: 44, v: "2,54", d: "5 sep" },
  { y: 62, v: "2,48", d: "6 sep" },
  { y: 72, v: "2,45", d: "7 sep · ahora" },
];

export const CAPITAL = 2_000_000;

export type Faq = { q: string; a: string };

export const FAQS: Faq[] = [
  {
    q: "¿Con esto gano seguro?",
    a: "No. Nadie puede prometerte eso, y quien lo haga te está mintiendo. Lo que hacemos es que dejes de apostar donde el precio está mal para ti, que es donde se pierde casi todo el dinero.",
  },
  {
    q: "¿Necesito saber de números?",
    a: "No. Verás una frase y un porcentaje: “gana 46 de cada 100 veces” y “sí, vale la pena”. Los cálculos se quedan por debajo.",
  },
  {
    q: "¿Cuánto tengo que apostar?",
    a: "Te lo decimos nosotros según el dinero que hayas separado. Suele ser poco, y esa es justo la parte importante.",
  },
  {
    q: "¿Siempre hay apuestas buenas?",
    a: "Casi nunca. Ayer había 27 entre 412 partidos. Habrá días con ninguna, y te lo diremos en vez de inventarnos algo.",
  },
];
