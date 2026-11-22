"use client";

import { PageHead, Switch, Warn } from "../ui";
import { HOUSES } from "@/lib/mock-data";

export function CasasView() {
  return (
    <section className="view" data-active="true">
      <PageHead
        kicker="Dónde apuestas"
        title="Tus casas"
        sub="Cinco conectadas. Cuantas más tengas, mejor cuota encontramos — la diferencia entre la mejor y la peor suele ser toda tu ganancia."
        controls={
          <button className="btn" type="button">
            Conectar otra casa
          </button>
        }
      />

      <div className="block">
        <div className="list">
          {HOUSES.map((h) => (
            <div className="li" key={h.name}>
              <span className={h.on ? "state on" : "state"}>{h.state}</span>
              <span className="txt">
                <b>{h.name}</b>
                <small>{h.note}</small>
              </span>
              <span className="val" style={h.active ? undefined : { color: "var(--g2)" }}>
                {h.balance}
              </span>
              <Switch label={`Activar ${h.name}`} defaultChecked={h.active} />
            </div>
          ))}
        </div>
      </div>

      <Warn title="La Casa D te limitó">
        Cuando ganas de forma constante, las casas te bajan el máximo que puedes apostar. Es normal
        y le pasa a todo el mundo que usa una herramienta como esta. Tener varias cuentas abiertas
        es la única defensa.
      </Warn>
    </section>
  );
}
