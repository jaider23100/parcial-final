import { NextResponse } from "next/server";
import { audit } from "@/lib/server/audit";
import { clientIp, fail, readJson, rejectForeignOrigin, requireApiSession } from "@/lib/server/http";
import { verifyPassword } from "@/lib/server/passwords";
import { endAllSessions, endSession } from "@/lib/server/session";
import { listHouses } from "@/lib/server/houses";
import { deleteUserAndData, exportUserData, findUserById, updateUserName } from "@/lib/server/users";
import { nameProblem } from "@/lib/security/validation";

/**
 * Derecho de consulta (Ley 1581 de 2012, art. 8): devuelve todo lo que LaCASA
 * guarda de la persona, en un archivo que puede descargar.
 */
export async function GET(request: Request) {
  const auth = await requireApiSession();
  if (!auth.ok) return auth.response;
  const data = exportUserData(auth.actor.id);
  if (!data) return fail(404, "No encontramos tu cuenta.");

  audit({
    type: "datos_consultados",
    level: "info",
    userId: auth.actor.id,
    ip: clientIp(request),
    detail: { recurso: "cuenta", motivo: "consulta del titular" },
  });
  // Las casas solo con el segundo factor verificado, igual que en la pantalla.
  const casas = auth.session.mfaAt ? listHouses(auth.actor.id) : "Verifica el segundo factor para incluirlas.";
  return new NextResponse(JSON.stringify({ ...data, casasConectadas: casas }, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="mis-datos-lacasa.json"',
      "Cache-Control": "no-store",
    },
  });
}

/** Derecho de actualización (Ley 1581 de 2012, art. 8): corregir el nombre. */
export async function PATCH(request: Request) {
  const foreign = rejectForeignOrigin(request);
  if (foreign) return foreign;
  const auth = await requireApiSession();
  if (!auth.ok) return auth.response;

  const body = await readJson<{ nombre: string }>(request);
  const name = typeof body?.nombre === "string" ? body.nombre.trim() : "";
  const problem = nameProblem(name);
  if (problem) return fail(400, problem);

  updateUserName(auth.actor.id, name);
  audit({
    type: "datos_actualizados",
    level: "info",
    userId: auth.actor.id,
    ip: clientIp(request),
    detail: { campo: "nombre" },
  });
  return NextResponse.json({ ok: true, nombre: name });
}

/**
 * Derecho de supresión (Ley 1581 de 2012, art. 8): la persona puede pedir que
 * se borren sus datos. Exige la contraseña para que nadie lo haga en su nombre
 * desde un computador que quedó abierto.
 */
export async function DELETE(request: Request) {
  const foreign = rejectForeignOrigin(request);
  if (foreign) return foreign;
  const auth = await requireApiSession();
  if (!auth.ok) return auth.response;

  const body = await readJson<{ clave: string }>(request);
  const user = findUserById(auth.actor.id);
  const password = typeof body?.clave === "string" ? body.clave : "";
  if (!user || !(await verifyPassword(user.clave_hash, password))) {
    return fail(401, "La contraseña no coincide.");
  }

  audit({ type: "cuenta_eliminada", level: "aviso", userId: user.id, ip: clientIp(request) });
  endAllSessions(user.id);
  deleteUserAndData(user.id);
  await endSession();
  return NextResponse.json({ ok: true });
}
