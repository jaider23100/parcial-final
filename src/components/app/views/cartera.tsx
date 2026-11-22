"use client";

import { Bars, Block, Kpi, PageHead, Seg } from "../ui";
import { ACTIVE_BETS, CLOSED_BETS, MONEY_BY_LEAGUE } from "@/lib/mock-data";
import { money, odds as fmtOdds } from "@/lib/format";

export function CarteraView() {
  return (
    <section className="view" data-active="true">
      <PageHead
        kicker="Tu dinero"
        title="Cartera"
        sub="Nueve apuestas activas y lo que llevas cerrado este mes. Nada de rachas ni celebraciones: números."
        controls={
          <Seg
            options={[
              { value: "activas", label: "Activas" },
              { value: "cerradas", label: "Cerradas" },
              { value: "todo", label: "Todo" },
            ]}
          />
        }
      />

      <div className="kpis">
        <Kpi label="Capital" value="$2.000.000" caption="Punto de partida: $1.500.000" />
        <Kpi label="Comprometido" value="$760.000" caption="38 % · límite 40 %" />
        <Kpi label="Este mes" value="+$130.000" caption="42 apuestas cerradas" />
        <Kpi label="Ganancia por peso" value="+4,1 %" caption="Sobre lo apostado" />
      </div>

      <Block title="Apuestas activas" aside="9 · $760.000">
        <div className="tablewrap">
        <table>
          <thead>
            <tr>
              <th>Partido</th>
              <th>Qué apostaste</th>
              <th className="r">Pusiste</th>
              <th className="r">Te pagan</th>
              <th className="r">Si gana</th>
              <th className="r">Estado</th>
            </tr>
          </thead>
          <tbody>
            {ACTIVE_BETS.map((b) => (
              <tr key={b.match}>
                <td>
                  <span className="match">
                    <b>{b.match}</b>
                    <span>{b.when}</span>
                  </span>
                </td>
                <td>
                  <span className="mkt">{b.market}</span>
                </td>
                <td className="r num">{money(b.stake)}</td>
                <td className="r num">{fmtOdds(b.odds)}</td>
                <td className="r num">{money(b.payout)}</td>
                <td className="r">
                  <span className={b.live ? "state on" : "state"}>{b.state}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </Block>

      <div className="cols even">
        <Block title="Últimas cerradas">
          <div className="list">
            {CLOSED_BETS.map((b) => (
              <div className="li" key={b.match}>
                <span className="txt">
                  <b>{b.match}</b>
                  <small>{b.detail}</small>
                </span>
                <span
                  className="val"
                  style={b.result < 0 ? { color: "var(--g2)" } : undefined}
                >
                  {b.result >= 0 ? `+${money(b.result)}` : `−${money(Math.abs(b.result))}`}
                </span>
              </div>
            ))}
          </div>
        </Block>

        <Block title="Dónde tienes el dinero">
          <div className="pad">
            <Bars rows={MONEY_BY_LEAGUE} />
          </div>
        </Block>
      </div>
    </section>
  );
}
