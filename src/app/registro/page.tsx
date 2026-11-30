import type { Metadata } from "next";
import { redirect } from "next/navigation";
import "@/styles/app.css";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignupForm } from "@/components/auth/signup-form";
import { APP_URL } from "@/lib/paths";
import { currentSession } from "@/lib/server/session";

export const metadata: Metadata = { title: "Crear cuenta — LaCASA" };

export default async function RegistroPage() {
  const session = await currentSession();
  if (session && !session.mfaPending) redirect(APP_URL);
  return (
    <AuthShell>
      <SignupForm />
    </AuthShell>
  );
}
