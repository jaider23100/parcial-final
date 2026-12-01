"use client";

import { useState } from "react";
import { Block, InputRow, PageHead, Switch, Warn } from "../ui";
import { DeleteAccount } from "../account/delete-account";
import { LimitsForm } from "../account/limits-form";
import { MfaSetup } from "../account/mfa-setup";
import { MyData } from "../account/my-data";
import type { AppUser } from "../user";

const KELLY_LABELS = [
  "Kelly entero",
  "Medio Kelly",
  "Un tercio de Kelly",
  "Un cuarto de Kelly",
];

export function AjustesView({ user }: { user: AppUser }) {
  const [kelly, setKelly] = useState(1);

  return (
    <section className="view" data-active="true">
      <PageHead
        kicker="Tus reglas"
        title="Ajustes y límites"
        sub="Lo que decides una vez y te protege el resto del año. Los límites de juego responsable no se pueden subir el mismo día en que se cambian."
      />

      <div className="cols even">
        <div className="stack">
          <Block title="Tu dinero">
            <div className="pad" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <InputRow label="Capital separado" value="$2.000.000" />
              <div>
                <div className="inputrow" style={{ marginBottom: 6 }}>
                  <label htmlFor="kf">Cuánto de agresivo</label>
                  <output>{KELLY_LABELS[4 - kelly]}</output>
                </div>
                <input
                  type="range"
                  id="kf"
                  min={1}
                  max={4}
                  step={1}
                  value={kelly}
                  aria-label="Fracción de Kelly"
                  onChange={(e) => setKelly(Number(e.target.value))}
                />
                <p
                  style={{
                    fontSize: 11.5,
                    color: "var(--g2)",
                    marginTop: 6,
                    lineHeight: 1.5,
                  }}
                >
                  Un cuarto es lo prudente. Kelly entero maximiza la ganancia a largo plazo pero
                  tiene unas caídas que casi nadie aguanta.
                </p>
              </div>
              <InputRow label="Límite por apuesta" value="$200.000" />
              <InputRow label="Límite comprometido a la vez" value="40 %" />
            </div>
          </Block>

          <Block title="Tu cuenta y seguridad" aside={user.email}>
            <div className="list">
              <MfaSetup user={user} />
              <MyData user={user} />
              <DeleteAccount />
            </div>
          </Block>

          <Block title="Cómo te avisamos">
            <div className="list">
              <div className="li">
                <span className="txt">
                  <b>Avisos al celular</b>
                </span>
                <Switch label="Celular" defaultChecked />
              </div>
              <div className="li">
                <span className="txt">
                  <b>Resumen por correo a las 10:00</b>
                </span>
                <Switch label="Correo" defaultChecked />
              </div>
              <div className="li">
                <span className="txt">
                  <b>Mostrar las que no valen la pena</b>
                  <small>Para ver también lo que descartamos</small>
                </span>
                <Switch label="Descartes" />
              </div>
            </div>
          </Block>
        </div>

        <div className="stack">
          <Block title="Juego responsable" aside="Subirlos espera 24 h">
            <div className="pad" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <LimitsForm />
              <div className="list" style={{ border: "1px solid var(--line)" }}>
                <div className="li">
                  <span className="txt">
                    <b>Bloquear los domingos por la noche</b>
                    <small>De 22:00 a 08:00</small>
                  </span>
                  <Switch label="Bloqueo" />
                </div>
                <div className="li">
                  <span className="txt">
                    <b>Recordarme cuánto llevo perdido</b>
                    <small>Cada vez que abro la aplicación</small>
                  </span>
                  <Switch label="Recordar" defaultChecked />
                </div>
              </div>
              <button className="btn danger" type="button">
                Pausar mi cuenta 30 días
              </button>
            </div>
          </Block>

          <Warn title="Si el juego deja de ser un juego, para">
            LaCASA no gana dinero con lo que tú apuestes y nunca te va a empujar a hacerlo. Si
            sientes que se te está saliendo de las manos, pausa tu cuenta acá arriba y busca ayuda:
            Jugadores Anónimos tiene grupos gratuitos en casi toda Latinoamérica.
          </Warn>
        </div>
      </div>
    </section>
  );
}
