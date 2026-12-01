"use client";

import { useEffect, useRef } from "react";
import { EnterButton } from "./enter-telon";
import { BrandMark } from "../brand-mark";
import { TICKER } from "@/lib/mock-data";

type Ball = {
  x: number;
  y: number;
  vy: number;
  row: number;
  x0: number;
  x1: number;
  set: boolean;
};

const ROWS = 13;
const BINS = ROWS + 1;

export function Hero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const countRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    const countEl = countRef.current;
    if (!cv || !countEl) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0;
    let H = 0;
    let bins: number[] = new Array(BINS).fill(0);
    const balls: Ball[] = [];
    let total = 0;
    let running = true;
    let frame = 0;
    let shown = 0;
    let rafId = 0;
    let cx = 0;
    let boardW = 0;
    let gap = 0;
    let pegTop = 0;
    let rowGap = 0;
    let floorY = 0;
    let histTop = 0;

    function layout() {
      const r = cv!.getBoundingClientRect();
      W = Math.max(1, r.width);
      H = Math.max(1, r.height);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv!.width = W * dpr;
      cv!.height = H * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const wide = W > 900;
      cx = wide ? W * 0.635 : W * 0.5;
      boardW = Math.min(wide ? W * 0.52 : W * 0.88, 720);
      gap = boardW / BINS;
      pegTop = H * (wide ? 0.16 : 0.3);
      floorY = H * 0.9;
      histTop = H * 0.62;
      rowGap = (H * 0.56 - pegTop) / ROWS;
    }

    function spawn() {
      if (balls.length >= 88 || frame % 3 !== 0) return;
      balls.push({
        x: cx + (Math.random() - 0.5) * gap * 0.3,
        y: pegTop - 30,
        vy: 0,
        row: 0,
        x0: 0,
        x1: 0,
        set: false,
      });
    }

    /** Cae una fila: al llegar a un clavo elige izquierda o derecha y se desliza. */
    function bounce(b: Ball) {
      const rowY = pegTop + b.row * rowGap;
      if (!b.set && b.y >= rowY - rowGap) {
        b.x0 = b.x;
        b.x1 = b.x + (Math.random() < 0.5 ? -1 : 1) * gap * 0.5;
        b.set = true;
      }
      if (b.set) {
        const t = Math.max(0, Math.min(1, (b.y - (rowY - rowGap)) / rowGap));
        b.x = b.x0 + (b.x1 - b.x0) * (t * t * (3 - 2 * t));
      }
      if (b.y >= rowY) {
        b.row++;
        b.set = false;
      }
    }

    function land(b: Ball) {
      const k = Math.max(0, Math.min(BINS - 1, Math.round((b.x - (cx - boardW / 2)) / gap - 0.5)));
      bins[k]++;
      total++;
    }

    function step() {
      frame++;
      spawn();
      for (let i = balls.length - 1; i >= 0; i--) {
        const b = balls[i];
        b.vy += 0.1;
        b.y += Math.min(b.vy, 4.4);
        if (b.row < ROWS) bounce(b);
        if (b.y >= floorY) {
          land(b);
          balls.splice(i, 1);
        }
      }
    }

    function draw() {
      ctx!.clearRect(0, 0, W, H);
      ctx!.fillStyle = "rgba(255,255,255,.13)";
      for (let r = 0; r < ROWS; r++) {
        const y = pegTop + r * rowGap;
        for (let j = 0; j <= r; j++) {
          ctx!.beginPath();
          ctx!.arc(cx + (j - r / 2) * gap, y, 1.5, 0, 6.2832);
          ctx!.fill();
        }
      }
      let max = 1;
      for (let m = 0; m < BINS; m++) if (bins[m] > max) max = bins[m];
      const bw = gap * 0.74;
      for (let i = 0; i < BINS; i++) {
        const h = (bins[i] / max) * (floorY - histTop);
        if (h < 0.6) continue;
        ctx!.fillStyle = "rgba(255,255,255," + (0.3 + 0.6 * (bins[i] / max)) + ")";
        ctx!.fillRect(cx - boardW / 2 + i * gap + (gap - bw) / 2, floorY - h, bw, h);
      }
      ctx!.fillStyle = "rgba(255,255,255,.22)";
      ctx!.fillRect(cx - boardW / 2, floorY, boardW, 1);
      ctx!.fillStyle = "#FFFFFF";
      for (const b of balls) {
        ctx!.beginPath();
        ctx!.arc(b.x, b.y, 2.5, 0, 6.2832);
        ctx!.fill();
      }
    }

    function loop() {
      if (running) {
        step();
        draw();
        shown += (total - shown) * 0.12;
        countEl!.textContent = Math.round(shown).toLocaleString("es-CO");
      }
      rafId = requestAnimationFrame(loop);
    }

    function still() {
      bins = [1, 4, 12, 28, 54, 84, 106, 112, 104, 80, 52, 26, 11, 3];
      draw();
      countEl!.textContent = (10000).toLocaleString("es-CO");
    }

    layout();
    const onResize = () => {
      layout();
      if (reduce) still();
    };
    window.addEventListener("resize", onResize);

    let io: IntersectionObserver | undefined;
    if (reduce) {
      running = false;
      still();
    } else {
      loop();
      io = new IntersectionObserver((e) => (running = e[0].isIntersecting), {
        threshold: 0,
      });
      io.observe(cv);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      io?.disconnect();
    };
  }, []);

  return (
    <header className="hero">
      <canvas id="galton" ref={canvasRef} aria-hidden="true" />
      <div className="veil" />

      <div className="wrap">
        <nav className="nav">
          <span className="logo">
            <BrandMark />
            LaCASA
          </span>
          <span className="navlinks">
            <a href="#simple">Cómo funciona</a>
            <a href="#veras">Qué verás</a>
            <a href="#dudas">Dudas</a>
          </span>
          <span className="navcta">
            <EnterButton className="btn ghost">Entrar</EnterButton>
            <a className="btn" href="#simple">
              Empezar gratis
            </a>
          </span>
        </nav>

        <div className="herobody">
          <div className="hcopy">
            <h1>
              <span className="rv">
                <span>¿Vale la</span>
              </span>
              <span className="rv">
                <span>pena esta</span>
              </span>
              <span className="rv">
                <span>apuesta?</span>
              </span>
            </h1>
            <p className="lede fade">
              La casa siempre gana porque calcula mejor que tú.{" "}
              <b>Aquí no te vamos a hacer ganar: te enseñamos a no donarle.</b>{" "}
              Jugamos el partido diez mil veces antes de que empiece y comparamos
              esas estadísticas con lo que te paga cada casa. El valor aparece justo
              ahí: cuando algo pasa más veces de lo que esa cuota da a entender.
            </p>
            <div className="acts fade">
              <EnterButton className="btn big">Entrar y ver las de hoy</EnterButton>
              <a className="btn big ghost" href="#simple">
                Cómo lo calculamos
              </a>
            </div>
            <div className="hstats fade">
              <span className="hstat">
                <b>412</b>
                <span className="mono">Partidos hoy</span>
              </span>
              <span className="hstat">
                <b>27</b>
                <span className="mono">Con ventaja</span>
              </span>
              <span className="hstat wide">
                <b>El resto, mejor ni tocarlos.</b>
                <span className="mono">Y te lo decimos</span>
              </span>
            </div>
          </div>
          <div className="counter">
            <b ref={countRef}>0</b>
            <span className="mono">Partidos simulados</span>
          </div>
        </div>
      </div>

      <div className="ticker">
        <div className="tape">
          <TickerSet />
          <TickerSet />
        </div>
      </div>
    </header>
  );
}

function TickerSet() {
  return (
    <div className="set">
      {TICKER.map((t) => (
        <span className="tk" key={t.match}>
          <span className="m">{t.match}</span>
          <span className="o">{t.odds}</span>
          <span className={t.good ? "v" : "v out"}>{t.verdict}</span>
        </span>
      ))}
    </div>
  );
}

