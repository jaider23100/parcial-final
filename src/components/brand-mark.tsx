/**
 * La marca de LaCASA. El icono viene de Fluent Emoji (Microsoft, licencia MIT)
 * y está guardado en public/marca.svg — no se carga de internet.
 *
 * Va como <img> a propósito: es un dibujo a color, y el CSS de la barra y de la
 * portada les impone trazo y relleno a los <svg> que tengan dentro, lo que lo
 * dejaría en blanco y negro.
 */
import { asset } from "@/lib/paths";

export function BrandMark({ size = 28 }: { size?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={asset("/marca.svg")}
      alt=""
      width={size}
      height={size}
      style={{ display: "block", width: size, height: size, flex: "none" }}
    />
  );
}
