import { safeEqual } from "@/lib/security/crypto";
import { audit } from "@/lib/server/audit";
import { HONEYTOKEN } from "@/lib/server/honeypot";
import { clientIp } from "@/lib/server/http";

/**
 * "API v1" que no existe: es la carnada de la credencial trampa. Cualquier
 * llamada queda anotada; si trae la clave de .env.example, es alerta crítica.
 */
async function handler(request: Request, ctx: RouteContext<"/api/v1/[...ruta]">) {
  const token = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const usedHoneytoken = token.length > 0 && safeEqual(token, HONEYTOKEN);
  audit({
    type: usedHoneytoken ? "honeypot_credencial" : "honeypot_ruta",
    level: usedHoneytoken ? "critico" : "alerta",
    ip: clientIp(request),
    detail: {
      ruta: `/api/v1/${(await ctx.params).ruta.join("/")}`,
      metodo: request.method,
      agente: request.headers.get("user-agent"),
    },
  });
  return Response.json({ error: "Credencial inválida" }, { status: 401 });
}

export const GET = handler;
export const POST = handler;
