import { BrandMark } from "@/components/brand-mark";
import { HOME_URL, PRIVACY_URL } from "@/lib/paths";

/** Marco común de entrar y crear cuenta: la marca arriba y la tarjeta centrada. */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="app solo">
      <main className="authcard">
        <a className="brand" href={HOME_URL} style={{ color: "inherit", textDecoration: "none" }}>
          <BrandMark />
          <b>LaCASA</b>
        </a>
        <div className="block">
          <div className="pad">{children}</div>
        </div>
        <p className="authalt">
          LaCASA no promete ganar: enseña a leer las probabilidades. Solo para mayores de 18 años.{" "}
          <a href={PRIVACY_URL}>Política de datos</a>
        </p>
      </main>
    </div>
  );
}
