"use client";

import { useState } from "react";
import { api } from "@/lib/client/api";
import { APP_URL, LOGIN_URL, PRIVACY_URL } from "@/lib/paths";

export function SignupForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const result = await api("/api/auth/registro", "POST", {
      nombre: name,
      email,
      clave: password,
      consentimiento: consent,
    });
    setBusy(false);
    if (result.ok) return location.assign(APP_URL);
    setError(result.error);
  }

  return (
    <form className="form" onSubmit={submit}>
      <div>
        <h1>Crear cuenta</h1>
        <p className="sub">
          Gratis. Después podrás activar el segundo factor y conectar tus casas de apuestas.
        </p>
      </div>
      {error && <p className="formerror" role="alert">{error}</p>}
      <div className="field">
        <label htmlFor="nombre">Nombre</label>
        <input
          id="nombre"
          autoComplete="name"
          required
          minLength={2}
          maxLength={80}
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor="email">Correo</label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor="clave">Contraseña</label>
        <input
          id="clave"
          type="password"
          autoComplete="new-password"
          required
          minLength={10}
          maxLength={128}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <small>Mínimo 10 caracteres. Una frase de varias palabras es más segura que una clave corta con símbolos.</small>
      </div>
      <label className="check">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} required />
        <span>
          Autorizo a LaCASA a tratar mis datos (nombre, correo, límites y casas conectadas) solo para
          prestar el servicio, según la Ley 1581 de 2012 y la{" "}
          <a href={PRIVACY_URL} target="_blank" rel="noopener">política de tratamiento de datos</a>. Puedo
          consultar, corregir y eliminar mis datos cuando quiera desde Ajustes.
        </span>
      </label>
      <button className="btn" type="submit" disabled={busy}>
        {busy ? "Creando…" : "Crear cuenta"}
      </button>
      <p className="authalt">
        ¿Ya tienes cuenta? <a href={LOGIN_URL}>Entra</a>
      </p>
    </form>
  );
}
