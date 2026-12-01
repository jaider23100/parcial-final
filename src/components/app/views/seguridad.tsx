"use client";

import { useCallback, useEffect, useState } from "react";
import { Block, Kpi, PageHead } from "../ui";
import { api } from "@/lib/client/api";

type Event = {
  id: number;
  at: string;
  tipo: string;
  nivel: "info" | "aviso" | "alerta" | "critico";
  usuario_id: number | null;
  email: string | null;
  ip: string | null;
  detalle: string | null;
};

const LABELS: Record<string, string> = {
  registro: "Cuenta creada",
  inicio_sesion: "Inicio de sesión",
  inicio_fallido: "Contraseña incorrecta",
  bloqueo_por_intentos: "Bloqueo por intentos (5 en 60 s)",
  intento_bloqueado: "Intento durante un bloqueo",
  mfa_activado: "Segundo factor activado",
  mfa_fallido: "Código del segundo factor incorrecto",
  mfa_correcto: "Segundo factor correcto",
  cierre_sesion: "Cierre de sesión",
  casa_conectada: "Casa conectada",
  casa_eliminada: "Casa quitada",
  limites_cambiados: "Límites cambiados",
  limites_rechazado: "Intento de subir límites el mismo día",
  acceso_denegado: "Acceso denegado",
  origen_invalido: "Petición desde otro sitio (CSRF)",
  cuenta_eliminada: "Cuenta eliminada (Ley 1581)",
  datos_consultados: "Consulta de datos personales",
  datos_actualizados: "Datos personales corregidos",
  cambio_de_rol: "Cambio de rol",
  honeypot_ruta: "Visita a una ruta trampa",
  honeypot_credencial: "Uso de la credencial trampa",
};

const time = (iso: string) => {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

function detailText(raw: string | null): string {
  if (!raw) return "";
  try {
    const value = JSON.parse(raw) as Record<string, unknown>;
    return Object.entries(value)
      .filter(([, v]) => v !== null && v !== undefined)
      .map(([k, v]) => `${k}: ${typeof v === "object" ? JSON.stringify(v) : String(v)}`)
      .join(" · ");
  } catch {
    return raw;
  }
}

export function SeguridadView() {
  const [events, setEvents] = useState<Event[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const result = await api<{ eventos: Event[] }>("/api/seguridad/eventos");
    if (result.ok) {
      setEvents(result.data.eventos);
      setError(null);
    } else setError(result.error);
  }, []);

  useEffect(() => {
    let cancelled = false;
    api<{ eventos: Event[] }>("/api/seguridad/eventos").then((result) => {
      if (cancelled) return;
      if (result.ok) setEvents(result.data.eventos);
      else setError(result.error);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const count = (pred: (e: Event) => boolean) => (events ? events.filter(pred).length : 0);
  const alerts = count((e) => e.nivel === "alerta" || e.nivel === "critico");
  const traps = count((e) => e.tipo.startsWith("honeypot"));
  const blocks = count((e) => e.tipo === "bloqueo_por_intentos");
  const failures = count((e) => e.tipo === "inicio_fallido" || e.tipo === "mfa_fallido");

  return (
    <section className="view" data-active="true">
      <PageHead
        kicker="Solo administrador"
        title="Registro de seguridad"
        sub="Todo lo que pasa con las cuentas queda anotado aquí y en data/logs/seguridad.jsonl, el archivo que lee Wazuh. Nunca se guardan contraseñas ni códigos."
        controls={
          <button className="btn ghost" type="button" onClick={load}>
            Actualizar
          </button>
        }
      />

      <div className="kpis">
        <Kpi label="Alertas" value={String(alerts)} caption="Nivel alerta o crítico" />
        <Kpi label="Trampas activadas" value={String(traps)} caption="Rutas y credencial señuelo" />
        <Kpi label="Bloqueos" value={String(blocks)} caption="5 fallos en 60 segundos" />
        <Kpi label="Fallos de acceso" value={String(failures)} caption="Contraseña o código" />
      </div>

      <Block title="Últimos eventos" aside={events ? `${events.length}` : undefined}>
        <EventsTable events={events} error={error} />
      </Block>
    </section>
  );
}

function EventsTable({ events, error }: { events: Event[] | null; error: string | null }) {
  if (error) return <p className="pad formerror">{error}</p>;
  if (events === null) {
    return <div className="pad" style={{ fontSize: 12.5, color: "var(--g2)" }}>Cargando…</div>;
  }
  return (
    <div className="tablewrap">
      <table>
        <thead>
          <tr>
            <th>Hora</th>
            <th>Nivel</th>
            <th>Evento</th>
            <th>Quién</th>
            <th>Desde</th>
            <th>Detalle</th>
          </tr>
        </thead>
        <tbody>
          {events.map((e) => (
            <tr key={e.id}>
              <td className="num">{time(e.at)}</td>
              <td>
                <span className={`lvl ${e.nivel}`}>{e.nivel}</span>
              </td>
              <td>{LABELS[e.tipo] ?? e.tipo}</td>
              <td>{e.email ?? (e.usuario_id ? `usuario ${e.usuario_id}` : "—")}</td>
              <td className="num">{e.ip ?? "—"}</td>
              <td style={{ whiteSpace: "normal", fontSize: 11.5, color: "var(--g2)", maxWidth: 320 }}>
                {detailText(e.detalle)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
