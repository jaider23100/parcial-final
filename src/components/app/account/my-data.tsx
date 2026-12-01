"use client";

import { useState } from "react";
import { api } from "@/lib/client/api";
import { PRIVACY_URL } from "@/lib/paths";
import type { AppUser } from "../user";

/** Derechos de consulta y actualización (Ley 1581 de 2012). */
export function MyData({ user }: { user: AppUser }) {
  const [name, setName] = useState(user.name);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(user.name);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    const result = await api<{ nombre: string }>("/api/cuenta", "PATCH", { nombre: draft });
    setBusy(false);
    if (!result.ok) return setMessage({ ok: false, text: result.error });
    setName(result.data.nombre);
    setEditing(false);
    setMessage({ ok: true, text: "Nombre actualizado." });
  }

  return (
    <>
      <div className="li">
        <span className="txt">
          <b>Descargar mis datos</b>
          <small>Todo lo que LaCASA guarda de ti, en un archivo. Nunca incluye contraseñas.</small>
        </span>
        <a className="btn ghost" href="/api/cuenta" download="mis-datos-lacasa.json">
          Descargar
        </a>
      </div>
      {editing ? (
        <form className="pad form" onSubmit={save}>
          <div className="field">
            <label htmlFor="mi-nombre">Nombre</label>
            <input id="mi-nombre" required minLength={2} maxLength={80} autoComplete="name" value={draft} onChange={(e) => setDraft(e.target.value)} />
          </div>
          {message && !message.ok && <p className="formerror" role="alert">{message.text}</p>}
          <span style={{ display: "flex", gap: 8 }}>
            <button className="btn ghost" type="button" onClick={() => { setEditing(false); setDraft(name); setMessage(null); }}>
              Cancelar
            </button>
            <button className="btn" type="submit" disabled={busy}>
              {busy ? "Guardando…" : "Guardar"}
            </button>
          </span>
        </form>
      ) : (
        <div className="li">
          <span className="txt">
            <b>Corregir mi nombre</b>
            <small>
              {message?.ok ? message.text : `Hoy: ${name}`} · <a href={PRIVACY_URL} target="_blank" rel="noopener">Política de datos</a>
            </small>
          </span>
          <button className="btn ghost" type="button" onClick={() => { setEditing(true); setMessage(null); }}>
            Corregir
          </button>
        </div>
      )}
    </>
  );
}
