"use client";

import { Block, Chip, EdgeChip, PageHead, Row } from "../ui";
import { HOUSE_ODDS } from "@/lib/mock-data";
import { edge as fmtEdge, odds as fmtOdds, pct1 } from "@/lib/format";

export function PartidoView({ onBet }: { onBet: () => void }) {
  return (
    <section className="view" data-active="true">
      <PageHead
        kicker="LaLiga · Jornada 4 · Montilivi"
        title="Girona — Real Betis"
        sub="Domingo 21:00 · faltan 3 h 12 min · última revisión hace 12 segundos"
        controls={
          <>
            <button className="btn ghost" type="button">
              Seguir partido
            </button>
            <button className="btn" type="button" onClick={onBet}>
              Registrar apuesta
            </button>
          </>
        }
      />

      <div className="cols even">
        <div className="stack">
          <Block title="Quién gana, de cada 100 veces" aside="Comisión de la casa 4,4 %">
            <div className="pad" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div className="stack1x2">
                <div className="s1" style={{ width: "46%" }}>
                  Girona · 46
                </div>
                <div className="sx" style={{ width: "26%" }}>
                  Empate · 26
                </div>
                <div style={{ width: "28%" }}>Betis · 28</div>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <EdgeChip value={13.2}>Ventaja en Girona ▲ 13,2 %</EdgeChip>
                <Chip tone="out">Goles esperados 1,74 — 1,21</Chip>
              </div>
            </div>
          </Block>

          <Block title="Qué te paga cada casa" aside="Gana el Girona">
            <div className="tablewrap">
            <table>
              <thead>
                <tr>
                  <th>Casa</th>
                  <th className="r">Girona</th>
                  <th className="r">Empate</th>
                  <th className="r">Betis</th>
                  <th className="r">Comisión</th>
                  <th className="r">Ventaja</th>
                </tr>
              </thead>
              <tbody>
                {HOUSE_ODDS.map((h) => {
                  const dim = h.tone === "off" ? { color: "var(--g2)" } : undefined;
                  return (
                    <tr key={h.house}>
                      <td style={dim}>
                        {h.best && <span className="tick" />}
                        {h.house}
                      </td>
                      <td className="r">
                        <span className="odds" style={dim}>
                          {fmtOdds(h.home)}
                        </span>
                      </td>
                      <td className="r num" style={dim}>
                        {fmtOdds(h.draw)}
                      </td>
                      <td className="r num" style={dim}>
                        {fmtOdds(h.away)}
                      </td>
                      <td className="r num" style={dim}>
                        {pct1(h.vig)}
                      </td>
                      <td className="r">
                        <EdgeChip value={h.edge} tone={h.tone === "on" ? "on" : "out"}>
                          {fmtEdge(h.edge)}
                        </EdgeChip>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            </div>
          </Block>
        </div>

        <div className="stack">
          <Block title="Después de jugarlo 10.000 veces">
            <div className="pad">
              <div className="readout">
                <div>
                  <span className="mono">Resultado más repetido</span>
                  <b>2 — 1</b>
                </div>
                <div>
                  <span className="mono">Cuántas veces</span>
                  <b>11,4 %</b>
                </div>
                <div>
                  <span className="mono">Goles en promedio</span>
                  <b>2,95</b>
                </div>
                <div>
                  <span className="mono">Marcan los dos</span>
                  <b>58,7 %</b>
                </div>
              </div>
            </div>
          </Block>

          <Block title="Por qué el modelo ve ventaja">
            <div
              className="pad"
              style={{ display: "flex", flexDirection: "column", gap: 11, fontSize: 12.5 }}
            >
              <Row label="Forma en casa (5 partidos)" value="2,18 goles/p" />
              <Row label="Forma fuera (5 partidos)" value="1,04 goles/p" />
              <Row label="Días de descanso" value="6 vs 3" />
              <Row label="Bajas importantes" value="0 vs 2" />
              <p
                style={{
                  borderTop: "1px solid var(--line)",
                  paddingTop: 11,
                  color: "var(--g2)",
                  lineHeight: 1.55,
                }}
              >
                El descanso y las dos bajas del Betis explican 4 de los 13 puntos de ventaja. El
                resto viene de la forma en casa.
              </p>
            </div>
          </Block>
        </div>
      </div>
    </section>
  );
}
