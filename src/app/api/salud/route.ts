import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";

/**
 * Chequeo de salud para Nagios (o cualquier monitor): 200 si la aplicación y
 * su base responden, 503 si no. No expone datos de usuarios.
 */
export function GET() {
  const startedAt = Date.now();
  try {
    db().prepare("SELECT 1").get();
    return NextResponse.json(
      { estado: "ok", base_de_datos: "ok", ms: Date.now() - startedAt, hora: new Date().toISOString() },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { estado: "falla", base_de_datos: "sin respuesta", hora: new Date().toISOString() },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
