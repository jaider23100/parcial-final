"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Bars, Block, EdgeChip, Kpi, PageHead, Seg } from "../ui";
import { IconPlus } from "../icons";
import { GOALS_DISTRIBUTION, ODDS_HISTORY, type EdgeRow } from "@/lib/mock-data";
import { fetchEdgeRows, type Range } from "@/lib/data";
import { edge as fmtEdge, money, odds as fmtOdds, pct } from "@/lib/format";

type SortKey = "match" | "odds" | "edge" | "stake";

/** Cuántos mercados se revisaron en total, para el contador de la barra. */
const TOTAL_MARKETS = 412;

/** Exigencia mínima de ventaja: cada clic en el filtro sube el listón. */
const EDGE_STEPS = [2, 5, 10, 20];

type Filters = {
  soloHoy: boolean;
  minEdge: number | null;
  odds: [number, number] | null;
};

const DEFAULT_FILTERS: Filters = { soloHoy: true, minEdge: 2, odds: [1.5, 4] };

export type Calc = {
  oddsCents: number;
  probPct: number;
  o: number;
  ev: number;
  stake: number;
  implied: number;
};

export function PanelView({
  calc,
  onOddsChange,
  onProbChange,
  onBet,
}: {
  calc: Calc;
  onOddsChange: (v: number) => void;
  onProbChange: (v: number) => void;
  onBet: () => void;
}) {
  const [range, setRange] = useState<Range>("hoy");
  const [loaded, setLoaded] = useState<{ range: Range; rows: EdgeRow[] } | null>(null);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({
    key: "edge",
    dir: "desc",
  });

  // Se está cargando mientras lo que hay guardado no corresponda al rango pedido.
  const loading = loaded?.range !== range;

  useEffect(() => {
    let cancelled = false;
    fetchEdgeRows(range).then((rows) => {
      if (!cancelled) setLoaded({ range, rows });
    });
    return () => {
      cancelled = true;
    };
  }, [range]);

  const rows = useMemo(() => {
    const source = loaded?.rows ?? [];
    const visible = source.filter(
      (r) =>
        (filters.minEdge === null || r.edge >= filters.minEdge) &&
        (filters.odds === null || (r.odds >= filters.odds[0] && r.odds <= filters.odds[1]))
    );
    return [...visible].sort((a, b) => {
      const r =
        sort.key === "match"
          ? a.match.localeCompare(b.match, "es")
          : (a[sort.key] ?? -Infinity) - (b[sort.key] ?? -Infinity);
      return sort.dir === "asc" ? r : -r;
    });
  }, [loaded, filters, sort]);

  const toggleSort = (key: SortKey) =>
    setSort((s) =>
      s.key === key ? { key, dir: s.dir === "desc" ? "asc" : "desc" } : { key, dir: "desc" }
    );

  const sortAttr = (key: SortKey) => {
    if (sort.key !== key) return undefined;
    return sort.dir === "asc" ? "ascending" : "descending";
  };

  const raiseEdge = () =>
    setFilters((f) => {
      const next = EDGE_STEPS[(EDGE_STEPS.indexOf(f.minEdge ?? 2) + 1) % EDGE_STEPS.length];
      return { ...f, minEdge: next };
    });

  return (
    <section className="view" data-active="true">
      <PageHead
        kicker="Domingo · 7 de septiembre"
        title="Estas cuatro valen la pena"
        sub="De 412 mercados revisados hoy, 27 tienen ventaja sobre la cuota y solo 4 la suficiente para jugarlas. El resto no aparece aquí a propósito."
        controls={
          <>
            <Seg
              options={[
                { value: "hoy", label: "Hoy" },
                { value: "48h", label: "48 h" },
                { value: "semana", label: "Semana" },
              ]}
              onChange={(v) => setRange(v as Range)}
            />
            <button className="btn ghost" type="button">
              Exportar
            </button>
          </>
        }
      />

      <div className="kpis">
        <Kpi label="Revisados hoy" value="412" caption="14 ligas · 5 casas">
          <svg viewBox="0 0 120 26" preserveAspectRatio="none">
            <g fill="currentColor">
              <rect x="0" y="14" width="10" height="12" />
              <rect x="15" y="10" width="10" height="16" />
              <rect x="30" y="17" width="10" height="9" />
              <rect x="45" y="6" width="10" height="20" />
              <rect x="60" y="12" width="10" height="14" />
              <rect x="75" y="16" width="10" height="10" />
              <rect x="90" y="8" width="10" height="18" />
              <rect x="105" y="3" width="10" height="23" />
            </g>
          </svg>
        </Kpi>
        <Kpi label="Con ventaja" value="27" caption="6,6 % de los mercados">
          <svg viewBox="0 0 120 26" preserveAspectRatio="none">
            <polyline
              points="0,20 15,18 30,21 45,14 60,16 75,10 90,12 105,6 120,4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            />
          </svg>
        </Kpi>
        <Kpi label="Acierto del modelo" value="61,4 %" caption="n = 1.248 · calibración 0,97">
          <svg viewBox="0 0 120 26" preserveAspectRatio="none">
            <polyline
              points="0,12 15,14 30,11 45,12 60,9 75,11 90,8 105,9 120,7"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <line
              x1="0"
              y1="13"
              x2="120"
              y2="13"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="3 3"
              opacity=".45"
            />
          </svg>
        </Kpi>
        <Kpi label="Comisión de las casas" value="4,7 %" caption="Media de 5 · 1X2">
          <svg viewBox="0 0 120 26" preserveAspectRatio="none">
            <polyline
              points="0,6 15,9 30,7 45,12 60,10 75,15 90,13 105,17 120,19"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            />
          </svg>
        </Kpi>
      </div>

      <div className="cols">
        <div className="stack">
          <div className="block">
            <header>
              <h4>Con ventaja hoy</h4>
            </header>

            <div className="filterbar">
              {filters.soloHoy && (
                <span className="fchip">
                  <b>Hoy</b>
                  <button
                    type="button"
                    aria-label="Quitar el filtro de hoy"
                    onClick={() => setFilters((f) => ({ ...f, soloHoy: false }))}
                  >
                    ✕
                  </button>
                </span>
              )}
              {filters.minEdge !== null && (
                <span className="fchip">
                  Ventaja{" "}
                  <button
                    type="button"
                    title="Subir la exigencia"
                    onClick={raiseEdge}
                    style={{
                      background: "none",
                      border: 0,
                      padding: 0,
                      font: "inherit",
                      fontWeight: 600,
                      color: "inherit",
                      cursor: "pointer",
                    }}
                  >
                    ≥ {pct(filters.minEdge)}
                  </button>
                  <button
                    type="button"
                    aria-label="Quitar el filtro de ventaja"
                    onClick={() => setFilters((f) => ({ ...f, minEdge: null }))}
                  >
                    ✕
                  </button>
                </span>
              )}
              {filters.odds !== null && (
                <span className="fchip">
                  Cuota{" "}
                  <b>
                    {fmtOdds(filters.odds[0])} — {fmtOdds(filters.odds[1])}
                  </b>
                  <button
                    type="button"
                    aria-label="Quitar el filtro de cuota"
                    onClick={() => setFilters((f) => ({ ...f, odds: null }))}
                  >
                    ✕
                  </button>
                </span>
              )}
              <button
                className="fadd"
                type="button"
                onClick={() => setFilters(DEFAULT_FILTERS)}
              >
                + Filtro
              </button>
              <span className="fcount">
                {loading ? "Actualizando…" : `${rows.length} de ${TOTAL_MARKETS} mercados`}
              </span>
            </div>

            <div className="tablewrap">
            <table>
              <thead>
                <tr>
                  <th data-sort="text" aria-sort={sortAttr("match")} onClick={() => toggleSort("match")}>
                    Partido<span className="car">▼</span>
                  </th>
                  <th>Qué pasa</th>
                  <th className="r" data-sort="num" aria-sort={sortAttr("odds")} onClick={() => toggleSort("odds")}>
                    Paga<span className="car">▼</span>
                  </th>
                  <th>De cada 100</th>
                  <th className="r" data-sort="num" aria-sort={sortAttr("edge")} onClick={() => toggleSort("edge")}>
                    Ventaja<span className="car">▼</span>
                  </th>
                  <th className="r" data-sort="num" aria-sort={sortAttr("stake")} onClick={() => toggleSort("stake")}>
                    Poner<span className="car">▼</span>
                  </th>
                  <th />
                </tr>
              </thead>

              {loading && <SkeletonRows />}

              {!loading && rows.length > 0 && (
                <tbody>
                  {rows.map((row) => (
                    <EdgeTableRow key={row.id} row={row} onBet={onBet} />
                  ))}
                </tbody>
              )}

              {!loading && rows.length === 0 && (
                <tbody>
                  <tr>
                    <td colSpan={7}>
                      <div className="empty">
                        <span className="box">∅</span>
                        <b style={{ fontSize: 14 }}>Hoy no hay ninguna que valga la pena</b>
                        <p>
                          Con ventaja mínima del {pct(filters.minEdge ?? 0)} y cuota entre{" "}
                          {fmtOdds(filters.odds?.[0] ?? 1)} y {fmtOdds(filters.odds?.[1] ?? 99)} no
                          queda nada en las próximas 24 horas. Y eso también es una respuesta: hoy
                          no se apuesta.
                        </p>
                        <span style={{ display: "flex", gap: 8, marginTop: 4 }}>
                          <button
                            className="btn ghost"
                            type="button"
                            onClick={() => setFilters((f) => ({ ...f, minEdge: 1 }))}
                          >
                            Bajar al 1 %
                          </button>
                          <button
                            className="btn"
                            type="button"
                            onClick={() =>
                              setFilters({ soloHoy: false, minEdge: null, odds: null })
                            }
                          >
                            Quitar filtros
                          </button>
                        </span>
                      </div>
                    </td>
                  </tr>
                </tbody>
              )}
            </table>
            </div>
          </div>

          <Block title="Cuántos goles caen · Girona — Real Betis" aside="Modelo sólido · mercado rayado">
            <div className="pad">
              <Bars
                rows={GOALS_DISTRIBUTION.map((g) => ({
                  left: g.label,
                  right: `${g.pct} %`,
                  width: g.width,
                }))}
              />
              <p style={{ marginTop: 14, fontSize: 12, color: "var(--g2)", lineHeight: 1.55 }}>
                El modelo carga más probabilidad en 2 y 3 goles que el mercado. De ahí sale la
                ventaja en “Más de 2,5”.
              </p>
            </div>
          </Block>
        </div>

        <div className="stack">
          <Block title="¿Cuánto pongo?" aside="Kelly ¼">
            <div className="pad" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div className="inputrow">
                <label htmlFor="o1">Lo que te pagan</label>
                <output>{fmtOdds(calc.o)}</output>
              </div>
              <input
                type="range"
                id="o1"
                min={110}
                max={600}
                value={calc.oddsCents}
                aria-label="Cuota"
                onChange={(e) => onOddsChange(Number(e.target.value))}
              />
              <div className="inputrow">
                <label htmlFor="p1">De cada 100 veces pasa</label>
                <output>{calc.probPct}</output>
              </div>
              <input
                type="range"
                id="p1"
                min={5}
                max={95}
                step={1}
                value={calc.probPct}
                aria-label="Probabilidad"
                onChange={(e) => onProbChange(Number(e.target.value))}
              />
              <div className="readout">
                <div>
                  <span className="mono">La casa dice</span>
                  <b>{calc.implied}</b>
                </div>
                <div>
                  <span className="mono">Tu ventaja</span>
                  <b style={{ color: calc.ev >= 0 ? "var(--ink)" : "var(--g3)" }}>
                    {(calc.ev >= 0 ? "+" : "−") +
                      Math.abs(calc.ev * 100)
                        .toFixed(1)
                        .replace(".", ",") +
                      " %"}
                  </b>
                </div>
              </div>
              <div className="stakebar">
                <span>Pon</span>
                <b>{money(calc.stake)}</b>
              </div>
              <button className="btn" type="button" style={{ width: "100%" }} onClick={onBet}>
                Registrar la apuesta
              </button>
            </div>
          </Block>

          <Block title="Cómo se movió" aside="7 días">
            <div className="pad">
              <OddsChart />
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: 12,
                  fontSize: 12,
                }}
              >
                <span style={{ color: "var(--g2)" }}>
                  Al abrir <b className="num" style={{ color: "var(--ink)" }}>2,60</b>
                </span>
                <span style={{ color: "var(--g2)" }}>
                  Ahora <b className="num" style={{ color: "var(--ink)" }}>2,45</b>
                </span>
                <EdgeChip value={-5.8}>▼ 5,8 %</EdgeChip>
              </div>
            </div>
          </Block>
        </div>
      </div>
    </section>
  );
}

function SkeletonRows() {
  return (
    <tbody>
      {[74, 62, 69].map((w, i) => (
        <tr key={w}>
          <td>
            <span className="sk" style={{ width: `${w}%` }} />
            <span className="sk" style={{ width: "40%", height: 7, marginTop: 5 }} />
          </td>
          <td>
            <span className="sk" style={{ width: 88 - i * 7 }} />
          </td>
          <td className="r">
            <span className="sk" style={{ width: 38, marginLeft: "auto" }} />
          </td>
          <td>
            <span className="sk" />
            <span className="sk" style={{ height: 6, marginTop: 5 }} />
          </td>
          <td className="r">
            <span className="sk" style={{ width: 58, height: 18, marginLeft: "auto" }} />
          </td>
          <td className="r">
            <span className="sk" style={{ width: 34, marginLeft: "auto" }} />
          </td>
          <td />
        </tr>
      ))}
    </tbody>
  );
}

function EdgeTableRow({ row, onBet }: { row: EdgeRow; onBet: () => void }) {
  const off = row.tier === "off";
  return (
    <tr>
      <td>
        <span className="match">
          <b>{row.match}</b>
          <span>
            {row.league} · {row.time}
          </span>
        </span>
      </td>
      <td>
        <span className="mkt">{row.market}</span>
      </td>
      <td className="r">
        <span className="odds" style={off ? { color: "var(--g2)" } : undefined}>
          {fmtOdds(row.odds)}
        </span>
      </td>
      <td>
        <span className="probcell">
          <span className="num" style={{ fontSize: 13, color: off ? "var(--g2)" : undefined }}>
            {row.prob} {off ? `vs ${row.implied}` : <span style={{ color: "var(--g2)" }}>vs {row.implied}</span>}
          </span>
          <span className="pbar" style={off ? { opacity: 0.5 } : undefined}>
            <i style={{ width: `${row.prob}%` }} />
            <u style={{ left: `${row.implied}%` }} />
          </span>
        </span>
      </td>
      <td className="r">
        <EdgeChip value={row.edge} tone={row.tier === "good" ? "on" : "out"}>
          {fmtEdge(row.edge)}
        </EdgeChip>
      </td>
      <td className="r num" style={row.stake === null ? { color: "var(--g3)" } : undefined}>
        {row.stake === null ? "—" : money(row.stake)}
      </td>
      <td className="r">
        <button className="iconbtn" type="button" onClick={onBet} aria-label={`Registrar ${row.match}`}>
          <IconPlus />
        </button>
      </td>
    </tr>
  );
}

function OddsChart() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<{ i: number; height: number } | null>(null);
  const point = hover ? ODDS_HISTORY[hover.i] : ODDS_HISTORY[ODDS_HISTORY.length - 1];
  const x = hover ? (hover.i / 6) * 100 : 100;

  return (
    <div
      className="chartwrap"
      ref={wrapRef}
      data-hover={hover ? "true" : "false"}
      onMouseMove={(e) => {
        const r = wrapRef.current?.getBoundingClientRect();
        if (!r) return;
        const i = Math.max(0, Math.min(6, Math.round(((e.clientX - r.left) / r.width) * 6)));
        setHover({ i, height: r.height });
      }}
      onMouseLeave={() => setHover(null)}
    >
      <span className="crosshair" style={{ left: `${x}%` }} />
      <span
        className="tip"
        style={{
          left: `${x}%`,
          top: hover ? (point.y / 120) * hover.height : undefined,
        }}
      >
        <b>{point.v}</b>
        <em>{hover ? point.d : "ahora"}</em>
      </span>
      <svg viewBox="0 0 300 120" style={{ width: "100%", height: "auto", display: "block", overflow: "visible" }}>
        <g stroke="currentColor" opacity=".14">
          <line x1="0" y1="20" x2="300" y2="20" />
          <line x1="0" y1="50" x2="300" y2="50" />
          <line x1="0" y1="80" x2="300" y2="80" />
          <line x1="0" y1="110" x2="300" y2="110" />
        </g>
        <line x1="0" y1="28" x2="300" y2="28" stroke="currentColor" strokeDasharray="4 4" opacity=".5" />
        <polyline
          points="0,28 50,34 100,30 150,48 200,44 250,62 300,72"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <circle cx="300" cy="72" r="4.5" fill="currentColor" />
      </svg>
    </div>
  );
}
