"use client";

import { Bars, Block, Kpi, PageHead, Seg } from "../ui";
import { CALIBRATION } from "@/lib/mock-data";

export function RendimientoView() {
  return (
    <section className="view" data-active="true">
      <PageHead
        kicker="La verdad"
        title="Rendimiento"
        sub="Seis meses, 1.248 apuestas. Aquí es donde se comprueba si el modelo sirve o si tuviste suerte."
        controls={
          <Seg
            initial="6m"
            options={[
              { value: "30d", label: "30 d" },
              { value: "6m", label: "6 meses" },
              { value: "todo", label: "Todo" },
            ]}
          />
        }
      />

      <div className="kpis">
        <Kpi label="Ganancia" value="+$500.000" caption="Sobre $1.500.000 iniciales" />
        <Kpi label="Por peso apostado" value="+3,8 %" caption="Lo importante, no el total" />
        <Kpi label="Aciertos" value="61,4 %" caption="766 de 1.248" />
        <Kpi label="Mejoras la cuota de cierre" value="+2,1 %" caption="La señal más confiable de todas" />
      </div>

      <div className="cols even">
        <Block title="Cómo fue creciendo" aside="Seis meses">
          <div className="pad">
            <svg viewBox="0 0 320 150" style={{ width: "100%", height: "auto", display: "block" }}>
              <defs>
                <linearGradient id="gArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="currentColor" stopOpacity=".18" />
                  <stop offset="1" stopColor="currentColor" stopOpacity="0" />
                </linearGradient>
              </defs>
              <g stroke="currentColor" opacity=".12">
                <line x1="0" y1="30" x2="320" y2="30" />
                <line x1="0" y1="70" x2="320" y2="70" />
                <line x1="0" y1="110" x2="320" y2="110" />
              </g>
              <path
                d="M0 130 30 122 60 128 90 104 120 112 150 88 180 96 210 66 240 74 270 46 300 38 320 30 320 150 0 150Z"
                fill="url(#gArea)"
              />
              <polyline
                points="0,130 30,122 60,128 90,104 120,112 150,88 180,96 210,66 240,74 270,46 300,38 320,30"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              <circle cx="320" cy="30" r="4" fill="currentColor" />
            </svg>
            <p style={{ marginTop: 12, fontSize: 12, color: "var(--g2)", lineHeight: 1.55 }}>
              Los dos escalones hacia abajo son rachas malas de tres semanas. Van a pasar: con
              ventaja del 4 % se pierde muchas veces seguidas.
            </p>
          </div>
        </Block>

        <Block title="¿Acierta lo que dice que acierta?" aside="Calibración 0,97">
          <div className="pad">
            <Bars rows={CALIBRATION} />
            <p style={{ marginTop: 14, fontSize: 12, color: "var(--g2)", lineHeight: 1.55 }}>
              Cuando el modelo dice “pasa 60 de cada 100”, pasa 58. Esa cercanía es lo único que
              hace confiable todo lo demás.
            </p>
          </div>
        </Block>
      </div>
    </section>
  );
}
