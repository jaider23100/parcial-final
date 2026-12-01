// Análisis estático (SAST) de LaCASA con su quality gate.
//   pnpm sast                     analiza y dice si pasa el quality gate
//   pnpm sast --reporte inicial   además guarda el reporte en
//                                 docs/evidencias/A4-sast/reporte-inicial.md
// Herramienta: ESLint con eslint-plugin-sonarjs (reglas del analizador de
// SonarQube para JS/TS) y eslint-plugin-security.
// Quality gate: 0 errores, 0 hallazgos de seguridad, 0 vulnerabilidades
// (reglas sonarjs de categoría vulnerabilidad) y complejidad cognitiva <= 15.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { ESLint } from "eslint";

const require = createRequire(import.meta.url);
const version = (name) => JSON.parse(readFileSync(require.resolve(`${name}/package.json`), "utf8")).version;

const args = process.argv.slice(2);
const label = args.includes("--reporte") ? args[args.indexOf("--reporte") + 1] : null;

const eslint = new ESLint();
const results = await eslint.lintFiles(["src", "tests", "scripts"]);

const findings = results.flatMap((file) =>
  file.messages.map((message) => ({
    file: path.relative(process.cwd(), file.filePath).replaceAll("\\", "/"),
    line: message.line,
    rule: message.ruleId ?? "(sintaxis)",
    severity: message.severity === 2 ? "error" : "aviso",
    text: message.message,
  }))
);

const errors = findings.filter((f) => f.severity === "error");
const security = findings.filter((f) => f.rule.startsWith("security/"));
const complexity = findings.filter((f) => f.rule === "sonarjs/cognitive-complexity");
const gate = [
  ["Errores", errors.length, 0],
  ["Hallazgos de seguridad (security/*)", security.length, 0],
  ["Funciones con complejidad cognitiva > 15", complexity.length, 0],
];
const passed = gate.every(([, value, max]) => value <= max);

const byRule = Object.entries(
  findings.reduce((acc, f) => ({ ...acc, [f.rule]: (acc[f.rule] ?? 0) + 1 }), {})
).sort((a, b) => b[1] - a[1]);

const lines = results.reduce((n, file) => n + (file.source ?? readFileSync(file.filePath, "utf8")).split("\n").length, 0);

const report = [
  label ? "# Reporte SAST (" + label + ")" : "# Reporte SAST",
  "",
  `- Fecha: ${new Date().toISOString()}`,
  `- Herramienta: ESLint ${ESLint.version}, eslint-plugin-sonarjs ${version("eslint-plugin-sonarjs")}, eslint-plugin-security ${version("eslint-plugin-security")}`,
  `- Alcance: src/, tests/, scripts/ (${results.length} archivos, ${lines} líneas)`,
  `- Configuración: eslint.config.mjs`,
  "",
  "## Quality gate",
  "",
  "| Condición | Valor | Máximo | Resultado |",
  "| --- | --- | --- | --- |",
  ...gate.map(([name, value, max]) => `| ${name} | ${value} | ${max} | ${value <= max ? "Pasa" : "Falla"} |`),
  "",
  `**Resultado: ${passed ? "PASA" : "FALLA"}** (${errors.length} errores, ${findings.length - errors.length} avisos).`,
  "",
  "## Hallazgos por regla",
  "",
  byRule.length ? "| Regla | Cantidad |\n| --- | --- |\n" + byRule.map(([r, n]) => `| ${r} | ${n} |`).join("\n") : "Sin hallazgos.",
  "",
  "## Detalle",
  "",
  findings.length
    ? "| Archivo | Línea | Severidad | Regla | Mensaje |\n| --- | --- | --- | --- | --- |\n" +
      findings.map((f) => `| ${f.file} | ${f.line} | ${f.severity} | ${f.rule} | ${f.text.replaceAll("|", "\\|")} |`).join("\n")
    : "Sin hallazgos.",
  "",
].join("\n");

if (label) {
  const dir = path.join(process.cwd(), "docs", "evidencias", "A4-sast");
  mkdirSync(dir, { recursive: true });
  const target = path.join(dir, `reporte-${label}.md`);
  writeFileSync(target, report);
  console.log(`Reporte guardado en ${path.relative(process.cwd(), target)}`);
}

for (const [name, value, max] of gate) console.log(`${value <= max ? "✓" : "✗"} ${name}: ${value} (máximo ${max})`);
console.log(`${findings.length} hallazgos (${errors.length} errores). Quality gate: ${passed ? "PASA" : "FALLA"}`);
process.exit(passed ? 0 : 1);
