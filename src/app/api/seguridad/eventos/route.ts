import { NextResponse } from "next/server";
import { canViewSecurityLog } from "@/lib/security/policy";
import { audit, recentEvents } from "@/lib/server/audit";
import { clientIp, fail, requireApiSession } from "@/lib/server/http";

/** Registro de seguridad. RBAC: solo administrador, y con segundo factor verificado. */
export async function GET(request: Request) {
  const auth = await requireApiSession({ mfa: true });
  if (!auth.ok) return auth.response;
  if (!canViewSecurityLog(auth.actor)) {
    audit({ type: "acceso_denegado", level: "alerta", userId: auth.actor.id, ip: clientIp(request), detail: { recurso: "registro_de_seguridad" } });
    return fail(403, "Solo el administrador puede ver el registro de seguridad.");
  }
  return NextResponse.json({ eventos: recentEvents(150) });
}
