import { describe, expect, it } from "vitest";
import {
  emailProblem,
  houseProblem,
  limitsProblem,
  nameProblem,
  parseId,
} from "@/lib/security/validation";

// Pruebas negativas: entradas típicas de un ataque que deben rechazarse.
const XSS = ["<script>alert(1)</script>", "<img src=x onerror=alert(1)>", "\"><svg onload=alert(1)>"];
const SQLI = ["' OR '1'='1", "admin'--", "1; DROP TABLE usuarios", "\" OR \"\"=\""];

describe("nombre", () => {
  it.each(XSS)("rechaza HTML o JavaScript: %s", (value) => {
    expect(nameProblem(value)).not.toBeNull();
  });
  it.each(SQLI)("rechaza fragmentos de SQL: %s", (value) => {
    expect(nameProblem(value)).not.toBeNull();
  });
  it("rechaza caracteres de control", () => {
    expect(nameProblem("Ana\u0000María")).not.toBeNull();
    expect(nameProblem("Ana\nMaría")).not.toBeNull();
  });
  it("rechaza vacío, muy corto y muy largo", () => {
    expect(nameProblem("")).not.toBeNull();
    expect(nameProblem("A")).not.toBeNull();
    expect(nameProblem("a".repeat(81))).not.toBeNull();
  });
  it("rechaza separadores al inicio, al final o seguidos", () => {
    expect(nameProblem("-Ana")).not.toBeNull();
    expect(nameProblem("Ana'")).not.toBeNull();
    expect(nameProblem("Ana  Ruiz")).not.toBeNull();
    expect(nameProblem("Ana.-Ruiz")).not.toBeNull();
  });
  it("responde rápido con un nombre largo y mal formado (sin ReDoS)", () => {
    const start = performance.now();
    nameProblem(`${"a ".repeat(39)}!`);
    expect(performance.now() - start).toBeLessThan(50);
  });
  it("acepta nombres reales con tildes, apóstrofos y guiones", () => {
    expect(nameProblem("María José Peña")).toBeNull();
    expect(nameProblem("D'Alessandro")).toBeNull();
    expect(nameProblem("Ana-Lucía O. Ruiz")).toBeNull();
  });
});

describe("correo", () => {
  it.each([
    "sin-arroba.com",
    "a@b",
    "a b@c.com",
    "x@y.com<script>",
    "' OR 1=1--@x.com",
    "a@b.c",
    `${"a".repeat(250)}@x.com`,
  ])("rechaza %s", (value) => {
    expect(emailProblem(value)).not.toBeNull();
  });
  it("acepta un correo normal", () => {
    expect(emailProblem("laura.gomez@correo.com.co")).toBeNull();
  });
  it("responde rápido aunque el correo sea largo y mal formado (sin ReDoS)", () => {
    const start = performance.now();
    emailProblem(`${"a.".repeat(120)}@${"b.".repeat(60)}`);
    expect(performance.now() - start).toBeLessThan(50);
  });
});

describe("cuenta de casa", () => {
  it("rechaza una casa que no está en la lista", () => {
    expect(houseProblem("Casa Falsa", "usuario", "clave")).not.toBeNull();
    expect(houseProblem("Betplay' OR '1'='1", "usuario", "clave")).not.toBeNull();
  });
  it("rechaza usuario o clave vacíos, enormes o con caracteres de control", () => {
    expect(houseProblem("Betplay", "ab", "clave")).not.toBeNull();
    expect(houseProblem("Betplay", "u".repeat(121), "clave")).not.toBeNull();
    expect(houseProblem("Betplay", "usuario\r\nX-Inyectado: 1", "clave")).not.toBeNull();
    expect(houseProblem("Betplay", "usuario", "abc")).not.toBeNull();
    expect(houseProblem("Betplay", "usuario", "c".repeat(201))).not.toBeNull();
  });
  it("acepta una cuenta válida", () => {
    expect(houseProblem("Wplay", "laura.apuestas", "clave-de-la-casa")).toBeNull();
  });
});

describe("límites", () => {
  it.each([
    [NaN, 5],
    [Infinity, 5],
    [9_999, 5],
    [50_000_001, 5],
    [100_000.5, 5],
    [-100_000, 5],
    [100_000, 0],
    [100_000, 51],
    [100_000, 2.5],
  ])("rechaza pérdida %s y apuestas %s", (loss, bets) => {
    expect(limitsProblem(loss, bets)).not.toBeNull();
  });
  it("acepta valores dentro del rango", () => {
    expect(limitsProblem(200_000, 6)).toBeNull();
  });
});

describe("identificador de ruta", () => {
  it.each(["0", "-1", "1.5", "1e3", "abc", "1 OR 1=1", "../1", "", "99999999999"])("rechaza %s", (value) => {
    expect(parseId(value)).toBeNull();
  });
  it("acepta enteros positivos", () => {
    expect(parseId("42")).toBe(42);
  });
});
