"use client";

import { createContext, useCallback, useContext, useEffect, useRef } from "react";
import { APP_URL } from "@/lib/paths";

const EnterContext = createContext<() => void>(() => {});

export function useEnter() {
  return useContext(EnterContext);
}

/** Telón de teatro: se cierra al entrar a la aplicación y se abre al volver. */
export function EnterTelon({ children }: { children: React.ReactNode }) {
  const telonRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const telon = telonRef.current;
    if (!telon) return;
    if (sessionStorage.getItem("lacasa-telon") !== "1") return;

    sessionStorage.removeItem("lacasa-telon");

    // Sin limpieza a propósito: es una animación de una sola vez al cargar. En
    // desarrollo React monta el efecto dos veces, y si la limpieza cancelara los
    // temporizadores el telón se quedaría cerrado (pantalla en negro).
    telon.classList.add("shut");
    requestAnimationFrame(() => {
      window.setTimeout(() => {
        telon.classList.add("open");
        window.setTimeout(() => telon.classList.remove("shut", "open"), 780);
      }, 120);
    });
  }, []);

  const enter = useCallback(() => {
    const telon = telonRef.current;
    const flash = flashRef.current;
    if (!telon || !flash) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.body.dataset.lock = "1";
    telon.style.pointerEvents = "auto";
    telon.classList.add("shut");
    window.setTimeout(() => flash.classList.add("on"), reduce ? 0 : 420);
    window.setTimeout(() => {
      sessionStorage.setItem("lacasa-telon", "1");
      // Recarga completa a propósito: la portada y la aplicación usan hojas de
      // estilo distintas que comparten nombres de clase. Con navegación de
      // cliente las dos quedarían activas a la vez y la aplicación se vería mal.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      location.href = APP_URL;
    }, reduce ? 120 : 1080);
  }, []);

  return (
    <EnterContext.Provider value={enter}>
      <div className="telon" ref={telonRef} aria-hidden="true">
        <div className="hojas">
          <i />
          <i />
        </div>
      </div>
      <div className="brandflash" ref={flashRef}>
        LaCASA
        <small>La casa siempre gana</small>
      </div>
      {children}
    </EnterContext.Provider>
  );
}

export function EnterButton({
  className,
  children,
}: {
  className: string;
  children: React.ReactNode;
}) {
  const enter = useEnter();
  return (
    <button className={className} type="button" onClick={enter}>
      {children}
    </button>
  );
}
