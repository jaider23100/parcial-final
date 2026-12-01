"use client";

import { useEffect, useState } from "react";
import { Block, PageHead, Warn } from "../ui";
import { IconShield } from "../icons";
import { api } from "@/lib/client/api";
import type { AppUser } from "../user";
import { KNOWN_HOUSES } from "@/lib/security/validation";

type House = { id: number; house: string; maskedUser: string; keyVersion: string; connectedAt: string };

const dateLabel = (iso: string) => iso.slice(0, 10).split("-").reverse().join("/");

export function CasasView({ user, onGoSettings }: { user: AppUser; onGoSettings: () => void }) {
  return (
    <section className="view" data-active="true">
      <PageHead
        kicker="Dónde apuestas"
        title="Tus casas"
        sub="Cuantas más casas tengas conectadas, mejor cuota encontramos. Las credenciales se guardan cifradas con AES-256 y solo tú puedes verlas."
      />
      {user.mfaVerified ? <HouseManager /> : <MfaRequired enabled={user.mfaEnabled} onGoSettings={onGoSettings} />}
      <Warn title="Las casas limitan a quien gana seguido">
        Cuando ganas de forma constante, las casas te bajan el máximo que puedes apostar. Es normal y
        le pasa a todo el mundo que usa una herramienta como esta. Tener varias cuentas abiertas es la
        única defensa.
      </Warn>
    </section>
  );
}

function MfaRequired({ enabled, onGoSettings }: { enabled: boolean; onGoSettings: () => void }) {
  return (
    <div className="block">
      <div className="empty">
        <span className="box" style={{ stroke: "currentColor", fill: "none", strokeWidth: 1.6 }}>
          <span style={{ width: 20, height: 20, display: "grid" }}>
            <IconShield />
          </span>
        </span>
        <b style={{ fontSize: 14 }}>Esta sección exige el segundo factor</b>
        <p>
          Con tus cuentas de casas alguien podría apostar con tu plata, así que LaCASA solo las muestra
          después de verificar el código de tu celular.
          {enabled ? " Cierra sesión y vuelve a entrar con tu código." : " Actívalo una sola vez en Ajustes."}
        </p>
        {!enabled && (
          <button className="btn" type="button" onClick={onGoSettings}>
            Activar en Ajustes
          </button>
        )}
      </div>
    </div>
  );
}

function HouseManager() {
  const [houses, setHouses] = useState<House[] | null>(null);
  const [house, setHouse] = useState<string>(KNOWN_HOUSES[0]);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api<{ casas: House[] }>("/api/casas").then((result) => {
      if (cancelled) return;
      if (result.ok) setHouses(result.data.casas);
      else setError(result.error);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  async function connect(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const result = await api<{ casas: House[] }>("/api/casas", "POST", { casa: house, usuario: username, clave: password });
    setBusy(false);
    setPassword("");
    if (!result.ok) return setError(result.error);
    setUsername("");
    setHouses(result.data.casas);
  }

  async function remove(id: number) {
    const result = await api<{ casas: House[] }>(`/api/casas/${id}`, "DELETE");
    if (result.ok) setHouses(result.data.casas);
    else setError(result.error);
  }

  return (
    <div className="cols">
      <Block title="Cuentas conectadas" aside={houses ? `${houses.length}` : undefined}>
        <HouseList houses={houses} onRemove={remove} />
      </Block>

      <Block title="Conectar una casa">
        <form className="pad form" onSubmit={connect}>
          <div className="field">
            <label htmlFor="casa">Casa</label>
            <select id="casa" value={house} onChange={(e) => setHouse(e.target.value)}>
              {KNOWN_HOUSES.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="casa-usuario">Usuario en esa casa</label>
            <input id="casa-usuario" autoComplete="off" required value={username} onChange={(e) => setUsername(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="casa-clave">Contraseña en esa casa</label>
            <input id="casa-clave" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            <small>Se cifra en el servidor antes de guardarse. LaCASA no la vuelve a mostrar.</small>
          </div>
          {error && <p className="formerror" role="alert">{error}</p>}
          <button className="btn" type="submit" disabled={busy}>
            {busy ? "Cifrando…" : "Conectar"}
          </button>
        </form>
      </Block>
    </div>
  );
}

function HouseList({ houses, onRemove }: { houses: House[] | null; onRemove: (id: number) => void }) {
  if (houses === null) {
    return <div className="pad" style={{ fontSize: 12.5, color: "var(--g2)" }}>Cargando…</div>;
  }
  if (houses.length === 0) {
    return (
      <div className="empty">
        <span className="box">∅</span>
        <b style={{ fontSize: 14 }}>Todavía no conectas ninguna casa</b>
        <p>Agrega la primera con el formulario. La contraseña nunca vuelve a mostrarse, ni a ti.</p>
      </div>
    );
  }
  return (
    <div className="list">
      {houses.map((h) => (
        <div className="li" key={h.id}>
          <span className="state on">Conectada</span>
          <span className="txt">
            <b>{h.house}</b>
            <small>
              {h.maskedUser} · desde el {dateLabel(h.connectedAt)} · cifrada con la llave {h.keyVersion}
            </small>
          </span>
          <button className="btn ghost" type="button" onClick={() => onRemove(h.id)}>
            Quitar
          </button>
        </div>
      ))}
    </div>
  );
}