import type { Metadata } from "next";
import "@/styles/app.css";
import { BrandMark } from "@/components/brand-mark";
import { HOME_URL, SIGNUP_URL } from "@/lib/paths";

export const metadata: Metadata = { title: "Política de tratamiento de datos — LaCASA" };

const CONTACT = "privacidad@lacasa.test";
const UPDATED = "30 de noviembre de 2026";

/**
 * Política de tratamiento de datos personales y aviso de privacidad, según la
 * Ley 1581 de 2012 y el Decreto 1377 de 2013 (compilado en el Decreto 1074 de 2015).
 */
export default function PrivacidadPage() {
  return (
    <div className="app solo">
      <main className="authcard legal">
        <a className="brand" href={HOME_URL} style={{ color: "inherit", textDecoration: "none" }}>
          <BrandMark />
          <b>LaCASA</b>
        </a>
        <div className="block">
          <article className="pad">
            <h1>Política de tratamiento de datos personales</h1>
            <p className="sub">Última actualización: {UPDATED}.</p>

            <h2>Aviso de privacidad</h2>
            <p>
              LaCASA es responsable del tratamiento de los datos personales que entregas al crear tu
              cuenta. Los usamos solo para prestar el servicio: identificarte, proteger tu cuenta, guardar
              tus límites de juego responsable y las casas de apuestas que conectas. Tienes derecho a
              conocer, actualizar, rectificar y suprimir tus datos, y a revocar la autorización. Puedes
              ejercerlos desde Ajustes o escribiendo a {CONTACT}. Esta página es la política completa.
            </p>

            <h2>1. Responsable</h2>
            <p>
              LaCASA, proyecto académico de análisis de apuestas deportivas. Contacto para temas de datos
              personales: {CONTACT}.
            </p>

            <h2>2. Datos que tratamos</h2>
            <ul>
              <li>Nombre y correo electrónico.</li>
              <li>Contraseña, guardada solo como hash Argon2id: nadie puede leerla, ni siquiera LaCASA.</li>
              <li>Secreto del segundo factor y cuentas de casas de apuestas, cifrados con AES-256-GCM.</li>
              <li>Límites de juego responsable.</li>
              <li>Registro de seguridad: inicios de sesión, cambios en la cuenta, dirección IP y navegador.</li>
            </ul>
            <p>No tratamos datos sensibles ni datos de menores de 18 años.</p>

            <h2>3. Finalidad</h2>
            <ul>
              <li>Crear y proteger tu cuenta, incluido el segundo factor.</li>
              <li>Mostrar tus casas conectadas y aplicar tus límites de juego responsable.</li>
              <li>Detectar accesos indebidos y responder a incidentes de seguridad.</li>
            </ul>
            <p>No vendemos ni compartimos tus datos con terceros, ni los usamos para publicidad.</p>

            <h2>4. Tus derechos (artículo 8 de la Ley 1581)</h2>
            <ul>
              <li><b>Conocer</b> tus datos: en Ajustes, «Descargar mis datos».</li>
              <li><b>Actualizar y rectificar</b>: en Ajustes, «Corregir mi nombre».</li>
              <li><b>Suprimir</b> tus datos y revocar la autorización: en Ajustes, «Eliminar mi cuenta y mis datos».</li>
              <li><b>Solicitar prueba</b> de la autorización: la fecha en que la diste aparece en tu archivo de datos.</li>
              <li><b>Ser informado</b> del uso que se les da, escribiendo a {CONTACT}.</li>
              <li>
                <b>Presentar quejas</b> ante la Superintendencia de Industria y Comercio, después de haber
                hecho la consulta o el reclamo ante LaCASA.
              </li>
            </ul>

            <h2>5. Consultas y reclamos</h2>
            <p>
              Las consultas se responden en máximo 10 días hábiles y los reclamos en máximo 15 días hábiles,
              contados desde que los recibimos, como indican los artículos 14 y 15 de la Ley 1581.
            </p>

            <h2>6. Seguridad y conservación</h2>
            <p>
              Los datos se guardan cifrados en el servidor de LaCASA mientras tengas cuenta. Al eliminarla
              se borran tu cuenta, tus límites y tus casas. El registro de seguridad se conserva para la
              trazabilidad de incidentes, pero sin tu correo.
            </p>

            <h2>7. Usuarios fuera de Colombia</h2>
            <p>
              LaCASA está dirigida a personas en Colombia. Si en el futuro tiene usuarios en la Unión
              Europea, aplicará también el Reglamento General de Protección de Datos (GDPR).
            </p>

            <h2>8. Vigencia</h2>
            <p>
              Esta política rige desde su publicación. Si cambia, lo avisaremos en la aplicación antes de
              aplicar el cambio.
            </p>
          </article>
        </div>
        <p className="authalt">
          <a href={SIGNUP_URL}>Volver a crear cuenta</a>
        </p>
      </main>
    </div>
  );
}
