import { NextResponse, type NextRequest } from "next/server";
import { isTrapPath } from "@/lib/security/traps";

/**
 * Primera capa de LaCASA, antes de que la petición llegue a la aplicación:
 *  - rutas trampa (honeypot) → se desvían a /api/trampa, que deja la alerta;
 *  - /app sin cookie de sesión → a la pantalla de entrada (chequeo rápido; la
 *    verificación real de la sesión la hace el servidor en cada página y ruta);
 *  - cabeceras de seguridad en todas las respuestas.
 */

const SESSION_COOKIE = "lacasa_sesion";
const isProd = process.env.NODE_ENV === "production";

function contentSecurityPolicy(nonce: string): string {
  return [
    "default-src 'self'",
    // Scripts: solo los propios y los que lleven el nonce de esta respuesta.
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isProd ? "" : " 'unsafe-eval'"}`,
    // Estilos en línea permitidos: la interfaz usa atributos style={...}, que
    // un nonce no cubre. Inyectar CSS no ejecuta código.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(isProd ? ["upgrade-insecure-requests"] : []),
  ].join("; ");
}

function withSecurityHeaders(response: NextResponse, csp: string): NextResponse {
  response.headers.set("Content-Security-Policy", csp);
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()");
  response.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  if (isProd) {
    // HSTS: el navegador solo vuelve a entrar por HTTPS durante 2 años.
    response.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  }
  return response;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = contentSecurityPolicy(nonce);

  if (isTrapPath(pathname)) {
    const target = new URL("/api/trampa", request.url);
    target.searchParams.set("ruta", pathname);
    return withSecurityHeaders(NextResponse.rewrite(target), csp);
  }

  if (pathname.startsWith("/app") && !request.cookies.has(SESSION_COOKIE)) {
    const login = new URL("/entrar", request.url);
    return withSecurityHeaders(NextResponse.redirect(login), csp);
  }

  // Next lee el nonce de esta cabecera de la petición y lo pone en sus scripts.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);
  return withSecurityHeaders(NextResponse.next({ request: { headers: requestHeaders } }), csp);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|marca\\.svg|icon\\.svg).*)"],
};
