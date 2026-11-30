import type { Metadata } from "next";
import { redirect } from "next/navigation";
import "@/styles/app.css";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { APP_URL } from "@/lib/paths";
import { currentSession } from "@/lib/server/session";

export const metadata: Metadata = { title: "Entrar — LaCASA" };

export default async function EntrarPage() {
  const session = await currentSession();
  if (session && !session.mfaPending) redirect(APP_URL);
  return (
    <AuthShell>
      <LoginForm startAtCode={session?.mfaPending ?? false} />
    </AuthShell>
  );
}
