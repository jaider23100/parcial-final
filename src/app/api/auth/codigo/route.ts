import { NextResponse } from "next/server";
import { verifyCode } from "@/lib/security/totp";
import { audit } from "@/lib/server/audit";
import { db } from "@/lib/server/db";
import { clientIp, fail, readJson, rejectForeignOrigin } from "@/lib/server/http";
import { currentSession, endSession, markMfaVerified } from "@/lib/server/session";
import { findUserById, readTotpSecret, recordTotpStep } from "@/lib/server/users";

const MAX_CODE_FAILURES = 5;

/** Segundo paso del inicio de sesión: el código de 6 dígitos de la app. */
export async function POST(request: Request) {
  const foreign = rejectForeignOrigin(request);
  if (foreign) return foreign;

  const session = await currentSession();
  if (!session || !session.mfaPending) return fail(401, "Primero escribe tu correo y contraseña.");

  const body = await readJson<{ codigo: string }>(request);
  const code = typeof body?.codigo === "string" ? body.codigo.replace(/\s/g, "") : "";
  const user = findUserById(session.user.id);
  const secret = user ? readTotpSecret(user) : null;
  const ip = clientIp(request);

  const step = user && secret ? verifyCode(secret, code, Date.now(), user.totp_ultimo_paso) : null;
  if (!user || step === null) {
    audit({ type: "mfa_fallido", level: "aviso", userId: session.user.id, ip });
    const since = new Date(Date.now() - 5 * 60 * 1000).toISOString();
    const { n } = db()
      .prepare("SELECT COUNT(*) AS n FROM eventos WHERE tipo = 'mfa_fallido' AND usuario_id = ? AND at >= ?")
      .get(session.user.id, since) as { n: number };
    if (n >= MAX_CODE_FAILURES) {
      // Quien tiene la contraseña pero no el celular no puede seguir probando códigos.
      audit({ type: "bloqueo_por_intentos", level: "alerta", userId: session.user.id, ip, detail: { paso: "codigo" } });
      await endSession();
      return fail(429, "Demasiados códigos incorrectos. Vuelve a iniciar sesión.");
    }
    return fail(401, "Código incorrecto o vencido.");
  }

  recordTotpStep(user.id, step);
  markMfaVerified(session.idHash);
  audit({ type: "inicio_sesion", level: "info", userId: user.id, email: user.email, ip, detail: { mfa: true } });
  return NextResponse.json({ ok: true });
}
