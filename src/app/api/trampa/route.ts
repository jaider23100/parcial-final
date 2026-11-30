import { audit } from "@/lib/server/audit";
import { clientIp } from "@/lib/server/http";

/**
 * Honeypot de baja interacción. El proxy desvía aquí las rutas trampa
 * (/admin, /wp-admin, /.env...). Responde un 404 corriente, para que quien
 * escanea no sepa que lo vieron, y deja la alerta.
 */
async function trap(request: Request) {
  const url = new URL(request.url);
  audit({
    type: "honeypot_ruta",
    level: "alerta",
    ip: clientIp(request),
    detail: {
      ruta: url.searchParams.get("ruta") ?? url.pathname,
      metodo: request.method,
      agente: request.headers.get("user-agent"),
    },
  });
  return new Response("Not Found", { status: 404, headers: { "Content-Type": "text/plain" } });
}

export const GET = trap;
export const POST = trap;
export const HEAD = trap;
