import { NextResponse } from "next/server";
import { audit } from "@/lib/server/audit";
import { clientIp, fail, readJson, rejectForeignOrigin, requireApiSession } from "@/lib/server/http";
import { addHouse, listHouses } from "@/lib/server/houses";

const KNOWN_HOUSES = ["Betplay", "Wplay", "Rushbet", "Codere", "Betano", "Yajuego", "Otra"];

/** Las cuentas de casas del usuario. Exigen sesión con segundo factor verificado. */
export async function GET(request: Request) {
  const auth = await requireApiSession({ mfa: true });
  if (!auth.ok) return auth.response;
  const casas = listHouses(auth.actor.id);
  // Acceso a datos personales cifrados: queda en el registro de seguridad.
  audit({
    type: "datos_consultados",
    level: "info",
    userId: auth.actor.id,
    ip: clientIp(request),
    detail: { recurso: "casas", cantidad: casas.length },
  });
  return NextResponse.json({ casas });
}

type Body = { casa: string; usuario: string; clave: string };

export async function POST(request: Request) {
  const foreign = rejectForeignOrigin(request);
  if (foreign) return foreign;
  const auth = await requireApiSession({ mfa: true });
  if (!auth.ok) return auth.response;

  const body = await readJson<Body>(request);
  const house = typeof body?.casa === "string" ? body.casa : "";
  const username = typeof body?.usuario === "string" ? body.usuario.trim() : "";
  const password = typeof body?.clave === "string" ? body.clave : "";
  if (!KNOWN_HOUSES.includes(house)) return fail(400, "Elige una casa de la lista.");
  if (username.length < 3 || username.length > 120) return fail(400, "Escribe el usuario de esa casa.");
  if (password.length < 4 || password.length > 200) return fail(400, "Escribe la contraseña de esa casa.");

  const id = addHouse(auth.actor.id, house, username, password);
  audit({ type: "casa_conectada", level: "info", userId: auth.actor.id, ip: clientIp(request), detail: { casa: house, id } });
  return NextResponse.json({ ok: true, casas: listHouses(auth.actor.id) });
}
