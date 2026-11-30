import type { Metadata } from "next";
import "@/styles/app.css";
import { Terminal } from "@/components/app/terminal";
import { requireSession } from "@/lib/server/session";

export const metadata: Metadata = {
  title: "LaCASA — siempre gana",
};

export default async function AppPage() {
  // Verificación real de la sesión (el proxy solo mira si hay cookie).
  const { user, mfaAt } = await requireSession();
  return (
    <Terminal
      user={{
        name: user.name,
        email: user.email,
        role: user.role,
        mfaEnabled: user.mfaEnabled,
        mfaVerified: mfaAt !== null,
      }}
    />
  );
}
