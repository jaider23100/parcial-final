"use client";

import { useState } from "react";
import { api } from "@/lib/client/api";
import { APP_URL, SIGNUP_URL } from "@/lib/paths";

export function LoginForm({ startAtCode }: { startAtCode: boolean }) {
  const [step, setStep] = useState<"clave" | "codigo">(startAtCode ? "codigo" : "clave");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submitPassword(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const result = await api<{ codigo: boolean }>("/api/auth/entrar", "POST", { email, clave: password });
    setBusy(false);
    setPassword("");
    if (!result.ok) return setError(result.error);
    if (result.data.codigo) return setStep("codigo");
    location.assign(APP_URL);
  }

  async function submitCode(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const result = await api("/api/auth/codigo", "POST", { codigo: code });
    setBusy(false);
    setCode("");
    if (result.ok) return location.assign(APP_URL);
    setError(result.error);
    // Tras demasiados códigos malos el servidor cierra la sesión: se vuelve al paso 1.
    if (result.status === 429) setStep("clave");
  }

  if (step === "codigo") {
    return (
      <form className="form" onSubmit={submitCode}>
        <div>
          <h1>Código de seguridad</h1>
          <p className="sub">
            Abre tu app autenticadora (Google o Microsoft Authenticator) y escribe los 6 dígitos de
            LaCASA. Cambian cada 30 segundos.
          </p>
        </div>
        {error && <p className="formerror" role="alert">{error}</p>}
        <div className="field">
          <label htmlFor="codigo">Código</label>
          <input
            id="codigo"
            className="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            required
            autoFocus
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          />
        </div>
        <button className="btn" type="submit" disabled={busy || code.length !== 6}>
          {busy ? "Verificando…" : "Entrar"}
        </button>
      </form>
    );
  }

  return (
    <form className="form" onSubmit={submitPassword}>
      <div>
        <h1>Entrar</h1>
        <p className="sub">Tu cuenta guarda tus límites y las casas donde apuestas.</p>
      </div>
      {error && <p className="formerror" role="alert">{error}</p>}
      <div className="field">
        <label htmlFor="email">Correo</label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          required
          autoFocus
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor="clave">Contraseña</label>
        <input
          id="clave"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      <button className="btn" type="submit" disabled={busy}>
        {busy ? "Entrando…" : "Entrar"}
      </button>
      <p className="authalt">
        ¿No tienes cuenta? <a href={SIGNUP_URL}>Crea una</a>
      </p>
    </form>
  );
}
