import { NextResponse } from "next/server";
import { decideLimitChange } from "@/lib/security/policy";
import { audit } from "@/lib/server/audit";
import { db, nowIso } from "@/lib/server/db";
import { clientIp, fail, readJson, rejectForeignOrigin, requireApiSession } from "@/lib/server/http";

type Row = { perdida_max_mes: number; apuestas_max_dia: number; actualizado_at: string };

const DEFAULTS = { perdida: 200000, apuestas: 6 };

function read(userId: number) {
  const row = db()
    .prepare("SELECT perdida_max_mes, apuestas_max_dia, actualizado_at FROM limites WHERE usuario_id = ?")
    .get(userId) as Row | undefined;
  return row
    ? { perdida: row.perdida_max_mes, apuestas: row.apuestas_max_dia, actualizado: row.actualizado_at }
    : { ...DEFAULTS, actualizado: null };
}

export async function GET() {
  const auth = await requireApiSession();
  if (!auth.ok) return auth.response;
  return NextResponse.json(read(auth.actor.id));
}

export async function PUT(request: Request) {
  const foreign = rejectForeignOrigin(request);
  if (foreign) return foreign;
  const auth = await requireApiSession();
  if (!auth.ok) return auth.response;

  const body = await readJson<{ perdida: number; apuestas: number }>(request);
  const loss = Number(body?.perdida);
  const bets = Number(body?.apuestas);
  if (!Number.isInteger(loss) || loss < 10000 || loss > 50_000_000) {
    return fail(400, "La pérdida máxima debe estar entre $10.000 y $50.000.000.");
  }
  if (!Number.isInteger(bets) || bets < 1 || bets > 50) {
    return fail(400, "Las apuestas por día deben estar entre 1 y 50.");
  }

  const current = read(auth.actor.id);
  const decision = decideLimitChange(
    current.actualizado
      ? { maxLossMonth: current.perdida, maxBetsDay: current.apuestas, updatedAt: new Date(current.actualizado) }
      : null,
    { maxLossMonth: loss, maxBetsDay: bets },
    new Date()
  );
  const ip = clientIp(request);
  if (!decision.ok) {
    audit({ type: "limites_rechazado", level: "aviso", userId: auth.actor.id, ip, detail: { pedido: { loss, bets } } });
    return fail(409, decision.reason);
  }

  db()
    .prepare(
      `INSERT INTO limites (usuario_id, perdida_max_mes, apuestas_max_dia, actualizado_at) VALUES (?, ?, ?, ?)
       ON CONFLICT(usuario_id) DO UPDATE SET perdida_max_mes = excluded.perdida_max_mes,
         apuestas_max_dia = excluded.apuestas_max_dia, actualizado_at = excluded.actualizado_at`
    )
    .run(auth.actor.id, loss, bets, nowIso());
  audit({
    type: "limites_cambiados",
    level: "info",
    userId: auth.actor.id,
    ip,
    detail: { antes: { loss: current.perdida, bets: current.apuestas }, despues: { loss, bets } },
  });
  return NextResponse.json(read(auth.actor.id));
}
