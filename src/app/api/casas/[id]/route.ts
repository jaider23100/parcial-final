import { NextResponse } from "next/server";
import { canUseHouseAccount } from "@/lib/security/policy";
import { parseId } from "@/lib/security/validation";
import { audit } from "@/lib/server/audit";
import { clientIp, fail, rejectForeignOrigin, requireApiSession } from "@/lib/server/http";
import { deleteHouse, houseOwner, listHouses } from "@/lib/server/houses";

export async function DELETE(request: Request, ctx: RouteContext<"/api/casas/[id]">) {
  const foreign = rejectForeignOrigin(request);
  if (foreign) return foreign;
  const auth = await requireApiSession({ mfa: true });
  if (!auth.ok) return auth.response;

  const id = parseId((await ctx.params).id);
  const owner = id === null ? undefined : houseOwner(id);
  // ABAC: solo el dueño. Una cuenta ajena responde igual que una inexistente.
  if (id === null || owner === undefined || !canUseHouseAccount(auth.actor, owner)) {
    if (owner !== undefined) {
      audit({ type: "acceso_denegado", level: "alerta", userId: auth.actor.id, ip: clientIp(request), detail: { recurso: `casa:${id}` } });
    }
    return fail(404, "Esa cuenta no existe.");
  }

  deleteHouse(id);
  audit({ type: "casa_eliminada", level: "info", userId: auth.actor.id, ip: clientIp(request), detail: { id } });
  return NextResponse.json({ ok: true, casas: listHouses(auth.actor.id) });
}
