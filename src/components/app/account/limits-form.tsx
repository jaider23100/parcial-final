"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client/api";
import { money } from "@/lib/format";

type Limits = { perdida: number; apuestas: number; actualizado: string | null };

/** Límites de juego responsable guardados en el servidor. Subirlos espera 24 h. */
export function LimitsForm() {
  const [saved, setSaved] = useState<Limits | null>(null);
  const [loss, setLoss] = useState("");
  const [bets, setBets] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api<Limits>("/api/limites").then((result) => {
      if (cancelled || !result.ok) return;
      setSaved(result.data);
      setLoss(String(result.data.perdida));
      setBets(String(result.data.apuestas));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    const result = await api<Limits>("/api/limites", "PUT", { perdida: Number(loss), apuestas: Number(bets) });
    setBusy(false);
    if (!result.ok) return setMessage({ ok: false, text: result.error });
    setSaved(result.data);
    setMessage({ ok: true, text: "Límites guardados." });
  }

  if (!saved) return <p style={{ fontSize: 12.5, color: "var(--g2)" }}>Cargando tus límites…</p>;

  return (
    <form className="form" onSubmit={save}>
      <div className="field">
        <label htmlFor="perdida">Pérdida máxima al mes (COP)</label>
        <input id="perdida" type="number" min={10000} step={10000} required value={loss} onChange={(e) => setLoss(e.target.value)} />
        <small>Hoy: {money(saved.perdida)}</small>
      </div>
      <div className="field">
        <label htmlFor="apuestas">Apuestas máximas al día</label>
        <input id="apuestas" type="number" min={1} max={50} required value={bets} onChange={(e) => setBets(e.target.value)} />
        <small>Bajarlos aplica de inmediato. Subirlos solo se puede 24 horas después del último cambio.</small>
      </div>
      {message && <p className={message.ok ? "formok" : "formerror"} role="status">{message.text}</p>}
      <button className="btn" type="submit" disabled={busy}>
        {busy ? "Guardando…" : "Guardar límites"}
      </button>
    </form>
  );
}
