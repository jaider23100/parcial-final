"use client";

import { Block, EdgeChip, PageHead, Switch } from "../ui";
import { ALERT_RULES, ALERTS_TODAY } from "@/lib/mock-data";
import { edge as fmtEdge } from "@/lib/format";

export function AlertasView() {
  return (
    <section className="view" data-active="true">
      <PageHead
        kicker="Avisos"
        title="Alertas"
        sub="Para no tener que mirar la pantalla todo el día. Tres reglas activas y lo que encontraron hoy."
        controls={
          <button className="btn" type="button">
            Nueva regla
          </button>
        }
      />

      <div className="cols even">
        <Block title="Tus reglas">
          <div className="list">
            {ALERT_RULES.map((r) => (
              <div className="li" key={r.title}>
                <span className="txt">
                  <b>{r.title}</b>
                  <small>{r.note}</small>
                </span>
                <Switch label={r.title} defaultChecked={r.on} />
              </div>
            ))}
          </div>
        </Block>

        <Block title="Saltaron hoy" aside="3">
          <div className="list">
            {ALERTS_TODAY.map((a) => (
              <div className="li" key={a.time}>
                <span className="mono" style={{ width: 52 }}>
                  {a.time}
                </span>
                <span className="txt">
                  <b>{a.match}</b>
                  <small>{a.note}</small>
                </span>
                <EdgeChip value={a.edge} tone={a.tone === "on" ? "on" : "out"}>
                  {fmtEdge(a.edge)}
                </EdgeChip>
              </div>
            ))}
          </div>
        </Block>
      </div>
    </section>
  );
}
