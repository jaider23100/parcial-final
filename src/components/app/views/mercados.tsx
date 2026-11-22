"use client";

import { EdgeChip, PageHead, Seg } from "../ui";
import { MARKET_LIST } from "@/lib/mock-data";
import { edge as fmtEdge } from "@/lib/format";

export function MercadosView() {
  return (
    <section className="view" data-active="true">
      <PageHead
        kicker="Explorador"
        title="Los 412 mercados"
        sub="Todo lo que hay hoy, sin filtrar por ventaja. Aquí es donde se busca a mano cuando quieres mirar tú."
        controls={
          <Seg
            options={[
              { value: "todos", label: "Todos" },
              { value: "ventaja", label: "Con ventaja" },
              { value: "guardados", label: "Guardados" },
            ]}
          />
        }
      />

      <div className="block">
        <div className="filterbar">
          <span className="fchip">
            <b>14 ligas</b>
            <button type="button" aria-label="Quitar">
              ✕
            </button>
          </span>
          <span className="fchip">
            Mercados <b>1X2 · Goles · Ambos marcan</b>
            <button type="button" aria-label="Quitar">
              ✕
            </button>
          </span>
          <button className="fadd" type="button">
            + Filtro
          </button>
          <span className="fcount">412 mercados · 27 con ventaja</span>
        </div>

        <div className="list">
          {MARKET_LIST.map((m) => (
            <div className="li" key={m.match}>
              <span className="mono" style={{ width: 110 }}>
                {m.league}
              </span>
              <span className="txt">
                <b>{m.match}</b>
                <small>{m.note}</small>
              </span>
              <EdgeChip value={m.edge} tone={m.tone === "on" ? "on" : "out"}>
                {fmtEdge(m.edge)}
              </EdgeChip>
              <span className={m.reviewed ? "state on" : "state"}>
                {m.reviewed ? "Revisado" : "Descartado"}
              </span>
            </div>
          ))}
        </div>

        <div className="pad" style={{ borderTop: "1px solid var(--line)", textAlign: "center" }}>
          <button className="btn ghost" type="button">
            Cargar 404 mercados más
          </button>
        </div>
      </div>
    </section>
  );
}
