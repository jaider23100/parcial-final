import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { generateSecret, otpauthUri, verifyCode } from "@/lib/security/totp";
import { audit } from "@/lib/server/audit";
import { clientIp, fail, readJson, rejectForeignOrigin, requireApiSession } from "@/lib/server/http";
import { markMfaVerified } from "@/lib/server/session";
import {
  activateTotp,
  findUserById,
  readTotpSecret,
  storePendingTotpSecret,
} from "@/lib/server/users";

/**
 * POST sin código: prepara un secreto nuevo y devuelve el QR para la app.
 * POST con código: confirma que la app quedó bien configurada y activa el MFA.
 */
export async function POST(request: Request) {
  const foreign = rejectForeignOrigin(request);
  if (foreign) return foreign;
  const auth = await requireApiSession();
  if (!auth.ok) return auth.response;
  const { session } = auth;

  // Cambiar un MFA ya activo exige haberlo usado en esta sesión.
  if (session.user.mfaEnabled && !session.mfaAt) {
    return fail(403, "Para cambiar el segundo factor, primero verifícalo.");
  }

  const body = await readJson<{ codigo: string }>(request);
  const code = typeof body?.codigo === "string" ? body.codigo.replace(/\s/g, "") : null;

  if (code === null) {
    const secret = generateSecret();
    storePendingTotpSecret(session.user.id, secret);
    const uri = otpauthUri(secret, session.user.email);
    return NextResponse.json({
      qr: await QRCode.toDataURL(uri, { margin: 1, width: 220 }),
      clave: secret.match(/.{1,4}/g)?.join(" ") ?? secret,
    });
  }

  const user = findUserById(session.user.id);
  const secret = user ? readTotpSecret(user) : null;
  const step = user && secret ? verifyCode(secret, code, Date.now(), user.totp_ultimo_paso) : null;
  if (!user || step === null) return fail(400, "Ese código no coincide. Revisa la hora del celular y vuelve a intentar.");

  activateTotp(user.id, step);
  markMfaVerified(session.idHash);
  audit({ type: "mfa_activado", level: "info", userId: user.id, ip: clientIp(request) });
  return NextResponse.json({ ok: true });
}
