import { NextResponse } from "next/server";
import { audit } from "@/lib/server/audit";
import { clientIp, fail, readJson, rejectForeignOrigin, requireApiSession } from "@/lib/server/http";
import { verifyPassword } from "@/lib/server/passwords";
import { endAllSessions, endSession } from "@/lib/server/session";
import { deleteUserAndData, findUserById } from "@/lib/server/users";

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
