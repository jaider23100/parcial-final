import { describe, expect, it } from "vitest";
import {
  canUseHouseAccount,
  canViewSecurityLog,
  decideLimitChange,
  lockedUntil,
  passwordProblem,
} from "@/lib/security/policy";

const now = new Date("2026-11-22T15:00:00Z");
const hoursAgo = (h: number) => new Date(now.getTime() - h * 3600 * 1000);
const secondsAgo = (s: number) => new Date(now.getTime() - s * 1000);

describe("RBAC y ABAC", () => {
  it("solo el administrador ve el registro de seguridad", () => {
    expect(canViewSecurityLog({ id: 1, role: "admin" })).toBe(true);
    expect(canViewSecurityLog({ id: 2, role: "usuario" })).toBe(false);
  });

  it("cada quien usa solo sus propias cuentas de casas, aunque sea administrador", () => {
    expect(canUseHouseAccount({ id: 2, role: "usuario" }, 2)).toBe(true);
    expect(canUseHouseAccount({ id: 1, role: "admin" }, 2)).toBe(false);
  });
});

describe("Límites de juego responsable", () => {
  const limits = { maxLossMonth: 200000, maxBetsDay: 6 };

  it("deja bajar un límite en cualquier momento", () => {
    const current = { ...limits, updatedAt: hoursAgo(1) };
    expect(decideLimitChange(current, { maxLossMonth: 100000, maxBetsDay: 6 }, now).ok).toBe(true);
  });

  it("no deja subirlo el mismo día en que se cambió", () => {
    const current = { ...limits, updatedAt: hoursAgo(3) };
    const decision = decideLimitChange(current, { maxLossMonth: 500000, maxBetsDay: 6 }, now);
    expect(decision.ok).toBe(false);
  });

  it("deja subirlo pasadas 24 horas", () => {
    const current = { ...limits, updatedAt: hoursAgo(25) };
    expect(decideLimitChange(current, { maxLossMonth: 500000, maxBetsDay: 10 }, now).ok).toBe(true);
  });

  it("el primer límite que se pone siempre se acepta", () => {
    expect(decideLimitChange(null, limits, now).ok).toBe(true);
  });
});

describe("Límite de intentos (5 fallos en 60 s)", () => {
  it("bloquea al quinto fallo dentro del minuto", () => {
    const fails = [50, 40, 30, 20, 10].map(secondsAgo);
    expect(lockedUntil(fails, now)).not.toBeNull();
  });

  it("no bloquea con 4 fallos", () => {
    expect(lockedUntil([40, 30, 20, 10].map(secondsAgo), now)).toBeNull();
  });

  it("no bloquea si los 5 fallos están repartidos en más de un minuto", () => {
    expect(lockedUntil([200, 150, 100, 50, 1].map(secondsAgo), now)).toBeNull();
  });

  it("el bloqueo dura 5 minutos y luego se levanta", () => {
    const fails = [400, 395, 390, 385, 380].map(secondsAgo);
    expect(lockedUntil(fails, now)).toBeNull();
  });
});

describe("Contraseñas", () => {
  it("exige al menos 10 caracteres", () => {
    expect(passwordProblem("corta1", "ana@correo.co")).not.toBeNull();
  });

  it("rechaza las más usadas", () => {
    expect(passwordProblem("password123", "ana@correo.co")).not.toBeNull();
  });

  it("rechaza las que contienen el correo", () => {
    expect(passwordProblem("anamaria2026!", "anamaria@correo.co")).not.toBeNull();
  });

  it("acepta una contraseña razonable", () => {
    expect(passwordProblem("cancha-azul-penal-77", "ana@correo.co")).toBeNull();
  });
});
