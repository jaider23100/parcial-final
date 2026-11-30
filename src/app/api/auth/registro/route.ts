import { NextResponse } from "next/server";
import { EMAIL_PATTERN, passwordProblem } from "@/lib/security/policy";
import { audit } from "@/lib/server/audit";
import { clientIp, fail, readJson, rejectForeignOrigin } from "@/lib/server/http";
import { hashPassword } from "@/lib/server/passwords";
import { startSession } from "@/lib/server/session";
import { createUser, findUserByEmail } from "@/lib/server/users";

type Body = { nombre: string; email: string; clave: string; consentimiento: boolean };

export async function POST(request: Request) {
  const foreign = rejectForeignOrigin(request);
  if (foreign) return foreign;

  const body = await readJson<Body>(request);
  const name = typeof body?.nombre === "string" ? body.nombre.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.clave === "string" ? body.clave : "";

  if (name.length < 2 || name.length > 80) return fail(400, "Escribe tu nombre (2 a 80 caracteres).");
  if (!EMAIL_PATTERN.test(email) || email.length > 254) return fail(400, "Ese correo no es válido.");
  const problem = passwordProblem(password, email);
  if (problem) return fail(400, problem);
  // Ley 1581 de 2012: sin autorización expresa no se tratan datos personales.
  if (body?.consentimiento !== true) {
    return fail(400, "Necesitamos tu autorización para tratar tus datos.");
  }

  if (findUserByEmail(email)) {
    return fail(409, "No se pudo crear la cuenta con ese correo. Si ya tienes una, entra con ella.");
  }

  const userId = createUser({ name, email, passwordHash: await hashPassword(password) });
  const ip = clientIp(request);
  audit({ type: "registro", level: "info", userId, email, ip });
  await startSession(userId, { mfaDone: false, ip, agent: request.headers.get("user-agent") });
  return NextResponse.json({ ok: true });
}
