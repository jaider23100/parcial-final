"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { BrandMark } from "../brand-mark";
import {
  IconAjustes,
  IconAlertas,
  IconCartera,
  IconCasas,
  IconCircle,
  IconMercados,
  IconModelos,
  IconPanel,
  IconPartido,
  IconPlus,
  IconRendimiento,
  IconSearch,
  IconInvert,
} from "./icons";
import { PanelView } from "./views/panel";
import { PartidoView } from "./views/partido";
import { MercadosView } from "./views/mercados";
import { CarteraView } from "./views/cartera";
import { RendimientoView } from "./views/rendimiento";
import { CasasView } from "./views/casas";
import { ModelosView } from "./views/modelos";
import { AlertasView } from "./views/alertas";
import { AjustesView } from "./views/ajustes";
import { SeguridadView } from "./views/seguridad";
import { IconShield } from "./icons";
import { api } from "@/lib/client/api";
import type { AppUser } from "./user";
import { CAPITAL } from "@/lib/mock-data";
import { HOME_URL } from "@/lib/paths";
import { money, odds as fmtOdds } from "@/lib/format";

type ViewKey =
  | "panel"
  | "partido"
  | "mercados"
  | "cartera"
  | "rendimiento"
  | "casas"
  | "modelos"
  | "alertas"
  | "ajustes"
  | "seguridad";

const TITLES: Record<ViewKey, string> = {
  panel: "Panel",
  partido: "Partido",
  mercados: "Mercados",
  cartera: "Cartera",
  rendimiento: "Rendimiento",
  casas: "Casas",
  modelos: "Modelos",
  alertas: "Alertas",
  ajustes: "Ajustes",
  seguridad: "Seguridad",
};

const NAV_GROUPS: {
  label: string;
  items: { key: ViewKey; label: string; icon: React.ReactNode; tail?: string; adminOnly?: boolean }[];
}[] = [
  {
    label: "Operación",
    items: [
      { key: "panel", label: "Panel", icon: <IconPanel />, tail: "27" },
      { key: "partido", label: "Partido", icon: <IconPartido /> },
      { key: "mercados", label: "Mercados", icon: <IconMercados />, tail: "412" },
    ],
  },
  {
    label: "Dinero",
    items: [
      { key: "cartera", label: "Cartera", icon: <IconCartera />, tail: "9" },
      { key: "rendimiento", label: "Rendimiento", icon: <IconRendimiento /> },
      { key: "casas", label: "Casas", icon: <IconCasas /> },
    ],
  },
  {
    label: "Sistema",
    items: [
      { key: "modelos", label: "Modelos", icon: <IconModelos /> },
      { key: "alertas", label: "Alertas", icon: <IconAlertas />, tail: "3" },
      { key: "ajustes", label: "Ajustes", icon: <IconAjustes /> },
      { key: "seguridad", label: "Seguridad", icon: <IconShield />, adminOnly: true },
    ],
  },
];

type PaletteItem = {
  group: string;
  label: string;
  icon: React.ReactNode;
  hint?: string;
  go?: ViewKey;
  act?: "bet" | "inv";
};

const PALETTE: PaletteItem[] = [
  { group: "Ir a", label: "Panel", icon: <IconPanel />, hint: "↵", go: "panel" },
  { group: "Ir a", label: "Cartera", icon: <IconCartera />, hint: "G · C", go: "cartera" },
  { group: "Ir a", label: "Rendimiento", icon: <IconRendimiento />, hint: "G · R", go: "rendimiento" },
  { group: "Ir a", label: "Ajustes", icon: <IconAjustes />, hint: "G · A", go: "ajustes" },
  { group: "Partidos con ventaja", label: "Girona — Real Betis", icon: <IconCircle />, hint: "▲ 13,2 %", go: "partido" },
  { group: "Partidos con ventaja", label: "Atalanta — Roma", icon: <IconCircle />, hint: "▲ 10,7 %", go: "partido" },
  { group: "Acciones", label: "Registrar una apuesta", icon: <IconPlus />, hint: "⌘N", act: "bet" },
  { group: "Acciones", label: "Invertir el tema", icon: <IconCircle />, act: "inv" },
];

/** La vista vive en el hash, así funcionan atrás y adelante del navegador. */
function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function readHashView(): ViewKey {
  const hash = location.hash.slice(1);
  return hash in TITLES ? (hash as ViewKey) : "panel";
}

const serverView = (): ViewKey => "panel";

export function Terminal({ user }: { user: AppUser }) {
  const isAdmin = user.role === "admin";
  const view = useSyncExternalStore(subscribeHash, readHashView, serverView);
  const telonRef = useRef<HTMLDivElement>(null);
  const [inverted, setInverted] = useState(false);
  const [palOpen, setPalOpen] = useState(false);
  const [palIdx, setPalIdx] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const palInput = useRef<HTMLInputElement>(null);

  // calculadora: vive acá porque la confirmación usa sus números
  const [oddsCents, setOddsCents] = useState(245);
  const [probPct, setProbPct] = useState(46);

  const calc = useMemo(() => {
    const o = oddsCents / 100;
    const p = probPct / 100;
    const b = o - 1;
    const ev = p * o - 1;
    const kellyQuarter = Math.max(0, (b * p - (1 - p)) / b) / 4;
    return {
      oddsCents,
      probPct,
      o,
      ev,
      implied: Math.round(100 / o),
      stake: Math.round((CAPITAL * kellyQuarter) / 1000) * 1000,
    };
  }, [oddsCents, probPct]);

  const payout = Math.round((calc.stake * calc.o) / 1000) * 1000;
  const evText =
    (calc.ev >= 0 ? "+" : "−") +
    Math.abs(calc.ev * 100)
      .toFixed(1)
      .replace(".", ",") +
    " %";

  // El telón es solo decorado: se maneja por clases, sin estado de React.
  useEffect(() => {
    const telon = telonRef.current;
    if (!telon) return;
    if (sessionStorage.getItem("lacasa-telon") !== "1") {
      telon.classList.add("gone");
      return;
    }
    sessionStorage.removeItem("lacasa-telon");

    // Sin limpieza, por lo mismo que en enter-telon.tsx: cancelar estos
    // temporizadores dejaría el telón tapando la pantalla.
    window.setTimeout(() => telon.classList.add("open"), 140);
    window.setTimeout(() => telon.classList.add("gone"), 940);
  }, []);

  const go = useCallback((v: ViewKey) => {
    location.hash = v;
    window.scrollTo(0, 0);
  }, []);

  const openPalette = useCallback(() => {
    setPalOpen(true);
    setPalIdx(0);
    window.setTimeout(() => palInput.current?.focus(), 30);
  }, []);

  const runPaletteItem = useCallback(
    (item: PaletteItem) => {
      if (item.go) go(item.go);
      if (item.act === "bet") setConfirmOpen(true);
      if (item.act === "inv") setInverted((v) => !v);
      setPalOpen(false);
    },
    [go]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPalOpen(false);
        setConfirmOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openPalette();
        return;
      }
      if (!palOpen) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setPalIdx((i) => (i + 1) % PALETTE.length);
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setPalIdx((i) => (i - 1 + PALETTE.length) % PALETTE.length);
      }
      if (e.key === "Enter") {
        e.preventDefault();
        runPaletteItem(PALETTE[palIdx]);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [palOpen, palIdx, openPalette, runPaletteItem]);

  const registerBet = () => {
    setToast(`${money(calc.stake)} a ${fmtOdds(calc.o)} · Girona`);
    setConfirmOpen(false);
    clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 4500);
  };

  const backToLanding = () => {
    sessionStorage.setItem("lacasa-telon", "1");
    // Recarga completa a propósito: ver la nota en enter-telon.tsx.
    location.href = HOME_URL;
  };

  const logout = async () => {
    await api("/api/auth/salir", "POST");
    location.assign(HOME_URL);
  };

  const groups = [...new Set(PALETTE.map((p) => p.group))];

  return (
    <>
      <div className="telon" ref={telonRef} aria-hidden="true">
        <i />
        <i />
      </div>

      <div className={`app${inverted ? " inv" : ""}`} data-density="comfortable">
        <aside className="rail">
          <button
            type="button"
            className="brand"
            onClick={backToLanding}
            title="Volver a la portada"
            style={{
              width: "100%",
              background: "none",
              border: 0,
              borderBottom: "1px solid var(--line)",
              font: "inherit",
              color: "inherit",
              textAlign: "left",
              cursor: "pointer",
            }}
          >
            <BrandMark />
            <b>LaCASA</b>
          </button>

          {NAV_GROUPS.map((group) => (
            <div className="navgroup" key={group.label}>
              <span className="mono">{group.label}</span>
              {group.items.filter((item) => !item.adminOnly || isAdmin).map((item) => (
                <button
                  className="navlink"
                  type="button"
                  key={item.key}
                  aria-current={view === item.key ? "true" : undefined}
                  onClick={() => go(item.key)}
                >
                  {item.icon}
                  {item.label}
                  {item.tail && <span className="tail">{item.tail}</span>}
                </button>
              ))}
            </div>
          ))}

          <div className="railfoot">
            <span className="mono">Capital</span>
            <b>$2.000.000</b>
            <span className="meter">
              <i />
            </span>
            <small>38 % comprometido · 9 activas</small>
          </div>
        </aside>

        <div className="main">
          <div className="topbar">
            <span className="crumb">
              <button
                type="button"
                onClick={backToLanding}
                title="Volver a la portada"
                style={{
                  background: "none",
                  border: 0,
                  padding: 0,
                  font: "inherit",
                  color: "inherit",
                  cursor: "pointer",
                }}
              >
                LaCASA
              </button>{" "}
              <b>/ {TITLES[view]}</b>
            </span>
            <button className="searchbox" type="button" onClick={openPalette}>
              <IconSearch />
              Buscar partido, mercado o acción<kbd>Ctrl K</kbd>
            </button>
            <span className="live">
              <i />
              Hace 12 s
            </span>
            <span className="userchip" title={user.email}>
              <b>{user.name}</b>
              {isAdmin && <span className="lvl aviso">Admin</span>}
            </span>
            <button className="btn ghost" type="button" onClick={logout}>
              Salir
            </button>
            <button
              className="iconbtn"
              type="button"
              title="Invertir el tema"
              onClick={() => setInverted((v) => !v)}
            >
              <IconInvert />
            </button>
          </div>

          <div className="canvas">
            {view === "panel" && (
              <PanelView
                calc={calc}
                onOddsChange={setOddsCents}
                onProbChange={setProbPct}
                onBet={() => setConfirmOpen(true)}
              />
            )}
            {view === "partido" && <PartidoView onBet={() => setConfirmOpen(true)} />}
            {view === "mercados" && <MercadosView />}
            {view === "cartera" && <CarteraView />}
            {view === "rendimiento" && <RendimientoView />}
            {view === "casas" && <CasasView user={user} onGoSettings={() => go("ajustes")} />}
            {view === "modelos" && <ModelosView />}
            {view === "alertas" && <AlertasView />}
            {view === "ajustes" && <AjustesView user={user} />}
            {view === "seguridad" && isAdmin && <SeguridadView />}
          </div>
        </div>

        <div
          className="overlay"
          data-open={palOpen ? "true" : "false"}
          onClick={(e) => {
            if (e.target === e.currentTarget) setPalOpen(false);
          }}
        >
          <div className="palette">
            <div className="pin">
              <IconSearch />
              <input
                ref={palInput}
                defaultValue=""
                placeholder="Escribe un partido, un mercado o una acción"
                aria-label="Buscar"
              />
            </div>
            {groups.map((group) => (
              <div className="pgroup" key={group}>
                <span className="mono">{group}</span>
                {PALETTE.map((item, i) =>
                  item.group !== group ? null : (
                    <div
                      className="pitem"
                      key={item.label}
                      data-active={palIdx === i ? "true" : "false"}
                      onMouseEnter={() => setPalIdx(i)}
                      onClick={() => runPaletteItem(item)}
                    >
                      {item.icon}
                      {item.label}
                      {item.hint && <span className="k">{item.hint}</span>}
                    </div>
                  )
                )}
              </div>
            ))}
            <div className="pfoot">
              <span>↑↓ navegar</span>
              <span>↵ abrir</span>
              <span>esc cerrar</span>
            </div>
          </div>
        </div>

        <div
          className="overlay center"
          data-open={confirmOpen ? "true" : "false"}
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmOpen(false);
          }}
        >
          <div className="modal">
            <header>
              <b>¿Seguro?</b>
              <span>Girona — Real Betis · Gana el Girona</span>
            </header>
            <div className="lines">
              <div className="mline">
                <span>Te pagan</span>
                <b>{fmtOdds(calc.o)}</b>
              </div>
              <div className="mline">
                <span>De cada 100 veces pasa</span>
                <b>{calc.probPct}</b>
              </div>
              <div className="mline">
                <span>Tu ventaja</span>
                <b>{evText}</b>
              </div>
              <div className="mline">
                <span>Si acierta te llevas</span>
                <b>{money(payout)}</b>
              </div>
              <div className="mline">
                <span>Te quedarías comprometido al</span>
                <b>40,3 %</b>
              </div>
            </div>
            <div className="mtotal">
              <span>Pones</span>
              <b>{money(calc.stake)}</b>
            </div>
            <div className="mcheck">
              <i />
              No preguntar por debajo de $200.000
            </div>
            <div className="mfoot">
              <button className="btn ghost" type="button" onClick={() => setConfirmOpen(false)}>
                Mejor no
              </button>
              <button className="btn" type="button" onClick={registerBet}>
                Sí, registrarla
              </button>
            </div>
          </div>
        </div>

        <div className="toast" data-open={toast ? "true" : "false"}>
          <span>
            <b>Registrada</b>
            <em>{toast ?? ""}</em>
          </span>
          <button type="button" onClick={() => setToast(null)}>
            Deshacer
          </button>
        </div>
      </div>
    </>
  );
}
