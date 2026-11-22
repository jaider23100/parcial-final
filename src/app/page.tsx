import "@/styles/landing.css";
import { EnterButton, EnterTelon } from "@/components/landing/enter-telon";
import { Hero } from "@/components/landing/hero";
import { BrandMark } from "@/components/brand-mark";
import { Dots } from "@/components/landing/dots";
import { FAQS, PREVIEW_ROWS } from "@/lib/mock-data";
import { APP_URL } from "@/lib/paths";

export default function LandingPage() {
  return (
    <EnterTelon>
      <Hero />

      <section className="light" id="simple">
        <div className="wrap">
          <div className="sec-top">
            <span className="mono">Sin enredos</span>
            <h2>Tres pasos, y te lo contamos en una frase</h2>
            <p>
              No necesitas saber nada de estadística. Nosotros hacemos las cuentas;
              tú solo lees el resultado.
            </p>
          </div>
          <div className="steps">
            <div className="step">
              <span className="mono">Uno</span>
              <h3>
                Jugamos el partido
                <br />
                10.000 veces
              </h3>
              <p>
                Con la forma de cada equipo, quién está lesionado y cuánto han
                descansado. De ahí sale cuántas veces gana cada uno de cada 100.
              </p>
              <div className="fig">
                <Dots />
              </div>
            </div>
            <div className="step">
              <span className="mono">Dos</span>
              <h3>
                Miramos qué
                <br />
                te paga cada casa
              </h3>
              <p>
                Todas pagan distinto por lo mismo. Buscamos la que mejor paga de las
                cinco y le descontamos la comisión que se lleva.
              </p>
              <div className="fig">
                <div className="bars">
                  <div>
                    CASA A <span className="best" style={{ width: "76%" }} />
                  </div>
                  <div>
                    CASA B <span style={{ width: "67%" }} />
                  </div>
                  <div>
                    CASA C <span style={{ width: "61%" }} />
                  </div>
                  <div>
                    CASA D <span style={{ width: "54%" }} />
                  </div>
                </div>
              </div>
            </div>
            <div className="step">
              <span className="mono">Tres</span>
              <h3>
                Te decimos si
                <br />
                vale la pena
              </h3>
              <p>
                Y cuánto poner según el dinero que tengas separado. Casi siempre será
                menos de lo que quisieras: eso es justo lo que te protege.
              </p>
              <div className="fig">
                <span className="verdict">Sí · $46.000 de $2.000.000</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="veras">
        <div className="wrap">
          <div className="sec-top">
            <span className="mono">La aplicación</span>
            <h2>Una lista corta y honesta</h2>
            <p>
              Nada de cientos de pronósticos. Solo los partidos donde de verdad hay
              algo, ordenados por cuánta ventaja tienes.
            </p>
          </div>
          <div className="preview">
            <div className="pvhead">
              <i />
              <i />
              <i />
              <span className="mono">lacasa.app · domingo 7 de septiembre</span>
            </div>
            {PREVIEW_ROWS.map((row) => (
              <div className="pvrow" key={row.match}>
                <span className="t">
                  <b>{row.match}</b>
                  <span>{row.detail}</span>
                </span>
                <span className="mk">{row.pays}</span>
                <span className="od">{row.prob}</span>
                <span className={row.good ? "vl" : "vl out"}>{row.verdict}</span>
              </div>
            ))}
            <div className="pvfoot">
              <span className="mono">4 de 412 partidos · el resto no aparece</span>
              <EnterButton className="btn ghost">Abrir la aplicación</EnterButton>
            </div>
          </div>
        </div>
      </section>

      <section className="light" id="dudas">
        <div className="wrap">
          <div className="sec-top">
            <span className="mono">Lo que sueles preguntar</span>
            <h2>Cuatro respuestas honestas</h2>
          </div>
          <div className="qa">
            {FAQS.map((faq) => (
              <div className="q" key={faq.q}>
                <h4>{faq.q}</h4>
                <p>{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="wrap close">
          <span className="mono">Empieza hoy</span>
          <h2>
            Mira antes
            <br />
            de apostar
          </h2>
          <p
            className="lede"
            style={{ textAlign: "center", maxWidth: "44ch", opacity: 1, animation: "none" }}
          >
            Gratis mientras dure la temporada. Sin tarjeta, sin pronósticos por
            WhatsApp, sin nadie gritándote que esta es la buena.
          </p>
          <EnterButton className="btn big">Entrar en LaCASA</EnterButton>
        </div>
      </section>

      <footer>
        <div className="wrap foot">
          <span className="logo">
            <BrandMark />
            LaCASA
          </span>
          <span className="mono">
            <a href="#simple">Cómo funciona</a>
            <a href="#veras">Qué verás</a>
            <a href="#dudas">Dudas</a>
          </span>
          <span className="mono">
            <a href={APP_URL}>Aplicación</a>
          </span>
          <p className="legal">
            LaCASA es una herramienta de análisis. No garantiza resultados ni te
            anima a apostar. Solo para mayores de 18 años. Si el juego deja de ser un
            juego, para — y busca ayuda.
          </p>
        </div>
      </footer>
    </EnterTelon>
  );
}
