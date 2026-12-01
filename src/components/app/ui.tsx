"use client";

import { useState } from "react";

export type SegOption = { value: string; label: string };

/** Control segmentado. Si no le pasas onChange solo cambia lo que se ve. */
export function Seg({
  options,
  initial,
  onChange,
}: {
  options: SegOption[];
  initial?: string;
  onChange?: (value: string) => void;
}) {
  const [active, setActive] = useState(initial ?? options[0].value);
  return (
    <span className="seg">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={active === o.value}
          onClick={() => {
            setActive(o.value);
            onChange?.(o.value);
          }}
        >
          {o.label}
        </button>
      ))}
    </span>
  );
}

export function Switch({
  label,
  defaultChecked = false,
}: {
  label: string;
  defaultChecked?: boolean;
}) {
  const [on, setOn] = useState(defaultChecked);
  return (
    <button
      className="sw"
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => setOn((v) => !v)}
    />
  );
}

/** on = ventaja clara · out = ventaja corta · off = sin ventaja */
export function Chip({
  tone = "on",
  children,
}: {
  tone?: "on" | "out" | "off";
  children: React.ReactNode;
}) {
  return (
    <span className={tone === "on" ? "chip" : `chip ${tone}`}>{children}</span>
  );
}

/**
 * Chip de ventaja: verde a favor, rojo en contra. `tone` solo decide cuánto
 * peso tiene — relleno para la ventaja clara, contorno para la corta.
 */
export function EdgeChip({
  value,
  tone = "on",
  children,
}: {
  value: number;
  tone?: "on" | "out" | "off";
  children: React.ReactNode;
}) {
  let cls = "chip up soft";
  if (value < 0) cls = "chip down";
  else if (tone === "on") cls = "chip up";
  return <span className={cls}>{children}</span>;
}

export type BarRow = { left: string; right: string; width: number };

export function Bars({ rows }: { rows: BarRow[] }) {
  return (
    <div className="bars">
      {rows.map((r) => (
        <div className="bar" key={r.left}>
          <span className="lab">
            <span>{r.left}</span>
            <span>{r.right}</span>
          </span>
          <span className="track">
            <i style={{ width: `${r.width}%` }} />
          </span>
        </div>
      ))}
    </div>
  );
}

export function PageHead({
  kicker,
  title,
  sub,
  controls,
}: {
  kicker: string;
  title: string;
  sub?: string;
  controls?: React.ReactNode;
}) {
  return (
    <div className="pagehead">
      <div>
        <span className="mono">{kicker}</span>
        <h2>{title}</h2>
        {sub && <p className="sub">{sub}</p>}
      </div>
      {controls && <div className="controls">{controls}</div>}
    </div>
  );
}

export function Block({
  title,
  aside,
  children,
}: {
  title: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="block">
      <header>
        <h4>{title}</h4>
        {aside && <span className="mono">{aside}</span>}
      </header>
      {children}
    </div>
  );
}

export function Kpi({
  label,
  value,
  caption,
  children,
}: {
  label: string;
  value: string;
  caption: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="kpi">
      <span className="mono">{label}</span>
      <span className="v">{value}</span>
      <span className="cap">{caption}</span>
      {children}
    </div>
  );
}

export function Warn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="warn">
      <span style={{ fontSize: 18, lineHeight: 1 }}>!</span>
      <span>
        <b>{title}</b>
        <p>{children}</p>
      </span>
    </div>
  );
}

export function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between" }}>
      <span style={{ color: "var(--g1)" }}>{label}</span>
      <b className="num" style={muted ? { color: "var(--g3)" } : undefined}>
        {value}
      </b>
    </div>
  );
}

export function InputRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="inputrow">
      <label>{label}</label>
      <output>{value}</output>
    </div>
  );
}
