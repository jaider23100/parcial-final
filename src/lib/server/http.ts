import "server-only";
import { NextResponse } from "next/server";
import type { Actor } from "@/lib/security/policy";
import { audit } from "./audit";
import { currentSession, type CurrentSession } from "./session";

/** Dirección del cliente. Detrás de un proxy viene en x-forwarded-for. */
export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "local";
}

export const fail = (status: number, message: string) =>
  NextResponse.json({ error: message }, { status });

/**
 * Protección contra CSRF: una petición que cambia datos debe venir de una
 * página del propio LaCASA. Otro sitio no puede fijar este encabezado.
 */
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function rejectForeignOrigin(request: Request): NextResponse | null {
  if (sameOrigin(request)) return null;
  audit({
    type: "origen_invalido",
    level: "alerta",
    ip: clientIp(request),
    detail: { ruta: new URL(request.url).pathname, origen: request.headers.get("origin") },
  });
  return fail(403, "Petición rechazada: no viene de LaCASA.");
}

export type ApiAuth =
  | { ok: true; session: CurrentSession; actor: Actor }
  | { ok: false; response: NextResponse };

/** Para rutas de la API: exige sesión completa, y si se pide, MFA verificado. */
export async function requireApiSession(options: { mfa?: boolean } = {}): Promise<ApiAuth> {
  const session = await currentSession();
  if (!session || session.mfaPending) {
    return { ok: false, response: fail(401, "Inicia sesión para continuar.") };
  }
  if (options.mfa && !session.mfaAt) {
    return {
      ok: false,
      response: fail(403, "Esta acción exige el segundo factor. Actívalo en Ajustes."),
    };
  }
  return { ok: true, session, actor: { id: session.user.id, role: session.user.role } };
}

/** Lee el cuerpo JSON; si no lo es, devuelve null en vez de lanzar. */
export async function readJson<T>(request: Request): Promise<Partial<T> | null> {
  try {
    const body = await request.json();
    return body && typeof body === "object" ? (body as Partial<T>) : null;
  } catch {
    return null;
  }
}
