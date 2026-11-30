"use client";

import { useState } from "react";
import { api } from "@/lib/client/api";
import type { AppUser } from "../user";

/** Activa el segundo factor: QR → código de la app → listo. */
export function MfaSetup({ user }: { user: AppUser }) {
  const enabled = user.mfaEnabled;
  const [setup, setSetup] = useState<{ qr: string; clave: string } | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function start() {
    setBusy(true);
    setError(null);
    const result = await api<{ qr: string; clave: string }>("/api/mfa", "POST", {});
    setBusy(false);
    if (!result.ok) return setError(result.error);
    setSetup(result.data);
  }

  async function confirm(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const result = await api("/api/mfa", "POST", { codigo: code });
    setBusy(false);
    setCode("");
    if (!result.ok) return setError(result.error);
    // Recargar para que la sesión, ya con el segundo factor verificado, abra Casas.
    location.reload();
  }

  if (enabled && !setup) {
    return (
      <div className="li">
        <span className="state on">Activo</span>
        <span className="txt">
          <b>Segundo factor (código del celular)</b>
          <small>Se pide al entrar y protege tus cuentas de casas de apuestas.</small>
          {error && <small style={{ color: "var(--down)" }}>{error}</small>}
        </span>
        <button className="btn ghost" type="button" onClick={start} disabled={busy}>
          Cambiar celular
        </button>
      </div>
    );
  }

  if (!setup) {
    return (
      <div className="li">
        <span className="state">Inactivo</span>
        <span className="txt">
          <b>Segundo factor (código del celular)</b>
          <small>Obligatorio para conectar casas de apuestas.</small>
          {error && <small style={{ color: "var(--down)" }}>{error}</small>}
        </span>
        <button className="btn" type="button" onClick={start} disabled={busy}>
          {busy ? "Preparando…" : "Activar"}
        </button>
      </div>
    );
  }

  return (
    <form className="pad form" onSubmit={confirm}>
      <p style={{ fontSize: 12.5, color: "var(--g1)", lineHeight: 1.5 }}>
        1. Abre Google Authenticator o Microsoft Authenticator y escanea este código.
      </p>
      <div className="qrbox">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={setup.qr} alt="Código QR para la app autenticadora" />
        <div className="field" style={{ flex: 1, minWidth: 160 }}>
          <label>¿No puedes escanear? Escribe esta clave</label>
          <span className="secretkey">{setup.clave}</span>
        </div>
      </div>
      <div className="field">
        <label htmlFor="mfa-code">2. Escribe el código de 6 dígitos que muestra la app</label>
        <input
          id="mfa-code"
          className="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          required
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
        />
      </div>
      {error && <p className="formerror" role="alert">{error}</p>}
      <button className="btn" type="submit" disabled={busy || code.length !== 6}>
        {busy ? "Verificando…" : "Confirmar y activar"}
      </button>
    </form>
  );
}
