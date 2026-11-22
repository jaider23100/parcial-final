"use client";

import { Block, PageHead, Row } from "../ui";
import { MODEL_VERSIONS } from "@/lib/mock-data";

export function ModelosView() {
  return (
    <section className="view" data-active="true">
      <PageHead
        kicker="El motor"
        title="Modelos"
        sub="La versión que está calculando ahora mismo y las anteriores. Cambiar de versión cambia todas las recomendaciones."
        controls={
          <>
            <button className="btn ghost" type="button">
              Comparar versiones
            </button>
            <button className="btn" type="button">
              Entrenar de nuevo
            </button>
          </>
        }
      />

      <div className="cols">
        <Block title="Versiones" aside="v4.2 activa">
          <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>Versión</th>
                <th>Entrenada</th>
                <th className="r">Partidos</th>
                <th className="r">Acierto</th>
                <th className="r">Calibración</th>
                <th className="r">Estado</th>
              </tr>
            </thead>
            <tbody>
              {MODEL_VERSIONS.map((m) => (
                <tr key={m.version}>
                  <td>
                    {m.on ? <b>{m.version}</b> : m.version} {m.kind}
                  </td>
                  <td className="num">{m.trained}</td>
                  <td className="r num">{m.matches}</td>
                  <td className="r num">{m.hit}</td>
                  <td className="r num">{m.calib}</td>
                  <td className="r">
                    <span className={m.on ? "state on" : "state"}>{m.state}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </Block>

        <Block title="Qué mira el modelo">
          <div
            className="pad"
            style={{ display: "flex", flexDirection: "column", gap: 13, fontSize: 12.5 }}
          >
            <Row label="Partidos que recuerda" value="Últimos 24" />
            <Row label="Ventaja de jugar en casa" value="+0,28 goles" />
            <Row label="Peso de los goles esperados" value="0,65" />
            <Row label="Descanso entre partidos" value="Sí" />
            <Row label="Bajas y sanciones" value="Sí" />
            <Row label="Clima" value="No" muted />
            <p
              style={{
                borderTop: "1px solid var(--line)",
                paddingTop: 12,
                color: "var(--g2)",
                lineHeight: 1.55,
              }}
            >
              Cada cosa que se añade tiene que mejorar la calibración en pruebas ciegas. Si no la
              mejora, se queda fuera aunque suene bien.
            </p>
          </div>
        </Block>
      </div>
    </section>
  );
}
