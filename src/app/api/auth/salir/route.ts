import { NextResponse } from "next/server";
import { audit } from "@/lib/server/audit";
import { clientIp, rejectForeignOrigin } from "@/lib/server/http";
import { currentSession, endSession } from "@/lib/server/session";

export async function POST(request: Request) {
  const foreign = rejectForeignOrigin(request);
  if (foreign) return foreign;
  const session = await currentSession();
  if (session) audit({ type: "cierre_sesion", level: "info", userId: session.user.id, ip: clientIp(request) });
  await endSession();
  return NextResponse.json({ ok: true });
}
