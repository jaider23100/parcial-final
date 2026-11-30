"use client";

import { useState } from "react";
import { api } from "@/lib/client/api";
import { HOME_URL } from "@/lib/paths";

/** Derecho de supresión (Ley 1581): borra la cuenta y sus datos. Pide la contraseña. */
export function DeleteAccount() {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function remove(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const result = await api("/api/cuenta", "DELETE", { clave: password });
    setBusy(false);
    setPassword("");
    if (!result.ok) return setError(result.error);
    location.assign(HOME_URL);
  }

  if (!open) {
    return (
      <div className="li">
        <span className="txt">
          <b>Eliminar mi cuenta y mis datos</b>
          <small>Borra tus límites y casas conectadas. No se puede deshacer.</small>
        </span>
        <button className="btn danger" type="button" onClick={() => setOpen(true)}>
          Eliminar
        </button>
      </div>
    );
  }

  return (
    <form className="pad form" onSubmit={remove}>
      <p style={{ fontSize: 12.5, color: "var(--g1)", lineHeight: 1.5 }}>
        Se borrarán tu cuenta, tus límites y tus casas conectadas. El registro de seguridad conserva
        lo que pasó, sin tu correo. Escribe tu contraseña para confirmar.
      </p>
      <div className="field">
        <label htmlFor="del-clave">Contraseña</label>
        <input id="del-clave" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      {error && <p className="formerror" role="alert">{error}</p>}
      <span style={{ display: "flex", gap: 8 }}>
        <button className="btn ghost" type="button" onClick={() => setOpen(false)}>
          Mejor no
        </button>
        <button className="btn danger" type="submit" disabled={busy}>
          {busy ? "Eliminando…" : "Sí, eliminar todo"}
        </button>
      </span>
    </form>
  );
}
