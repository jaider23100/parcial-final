// Métricas de calidad de LaCASA (ítem A5).
//   pnpm test:cobertura && pnpm metricas
// Escribe docs/evidencias/A5-metricas/metricas.md con:
//   - complejidad ciclomática por módulo (regla `complexity` de ESLint)
//   - tamaño en líneas de código (KLOC, sin líneas vacías ni comentarios)
//   - cobertura de pruebas (coverage/coverage-summary.json de Vitest)
//   - densidad de defectos (docs/calidad/defectos.md ÷ KLOC)
//   - deuda técnica (hallazgos SAST pendientes + deuda registrada a mano)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ESLint } from "eslint";

const ROOT = process.cwd();
const rel = (file) => path.relative(ROOT, file).replaceAll("\\", "/");

// Módulo = carpeta de primer nivel dentro de src/lib, src/app/api o src/components.
function moduleOf(file) {
  const parts = rel(file).split("/");
  if (parts[1] === "lib") return parts.length > 3 ? `src/lib/${parts[2]}` : "src/lib (raíz)";
  if (parts[1] === "app") return parts[2] === "api" ? "src/app/api" : "src/app (páginas)";
  if (parts[1] === "components") return `src/components/${parts.length > 3 ? parts[2] : "(raíz)"}`;
  return rel(file);
}

/** Líneas de código: sin vacías ni comentarios de línea o de bloque. */
function codeLines(source) {
  let inBlock = false;
  let count = 0;
  for (const raw of source.split("\n")) {
    const line = raw.trim();
    if (inBlock) {
      if (line.includes("*/")) inBlock = false;
      continue;
    }
    if (!line || line.startsWith("//")) continue;
    if (line.startsWith("/*")) {
      inBlock = !line.includes("*/");
      continue;
    }
    count++;
  }
  return count;
}

// 1. Complejidad ciclomática: con máximo 0, ESLint informa la de cada función.
const eslint = new ESLint({
  overrideConfig: { rules: { complexity: ["warn", 0] } },
  ruleFilter: ({ ruleId }) => ruleId === "complexity",
});
const results = await eslint.lintFiles(["src/**/*.{ts,tsx}"]);

const modules = new Map();
for (const file of results) {
  const name = moduleOf(file.filePath);
  const entry = modules.get(name) ?? { files: 0, loc: 0, functions: 0, total: 0, max: 0, worst: "" };
  entry.files++;
  entry.loc += codeLines(file.source ?? readFileSync(file.filePath, "utf8"));
  for (const message of file.messages) {
    const value = Number(/complexity of (\d+)/.exec(message.message)?.[1] ?? 0);
    entry.functions++;
    entry.total += value;
    if (value > entry.max) {
      entry.max = value;
      entry.worst = `${rel(file.filePath)}:${message.line}`;
    }
  }
  modules.set(name, entry);
}
const rows = [...modules.entries()].sort((a, b) => a[0].localeCompare(b[0]));
const totalLoc = rows.reduce((n, [, m]) => n + m.loc, 0);
const totalFunctions = rows.reduce((n, [, m]) => n + m.functions, 0);
const totalComplexity = rows.reduce((n, [, m]) => n + m.total, 0);
const kloc = totalLoc / 1000;

// 2. Cobertura.
const summaryPath = path.join(ROOT, "coverage", "coverage-summary.json");
const coverage = existsSync(summaryPath) ? JSON.parse(readFileSync(summaryPath, "utf8")).total : null;

// 3. Defectos: filas de la tabla de docs/calidad/defectos.md (empiezan con "| D").
const defectsPath = path.join(ROOT, "docs", "calidad", "defectos.md");
const defects = existsSync(defectsPath)
  ? readFileSync(defectsPath, "utf8").split("\n").filter((line) => /^\| D\d+/.test(line)).length
  : 0;

// 4. Deuda técnica: hallazgos SAST pendientes (con el remedio estimado de
// SonarQube: 5 min por aviso, 15 por error) + deuda registrada a mano.
const sast = await new ESLint().lintFiles(["src", "tests", "scripts"]);
const pending = sast.flatMap((f) => f.messages);
const sastMinutes = pending.reduce((n, m) => n + (m.severity === 2 ? 15 : 5), 0);
const debtPath = path.join(ROOT, "docs", "calidad", "deuda.md");
const manualDebt = existsSync(debtPath)
  ? readFileSync(debtPath, "utf8")
      .split("\n")
      .filter((line) => /^\| T\d+/.test(line))
      .map((line) => Number(line.split("|").at(-2)?.trim() ?? 0))
  : [];
const manualHours = manualDebt.reduce((n, h) => n + (Number.isFinite(h) ? h : 0), 0);

const pct = (value) => (value === undefined ? "—" : `${value.pct.toFixed(2)} % (${value.covered}/${value.total})`);
const fixed = (n, d = 2) => n.toFixed(d).replace(".", ",");

const report = `# Métricas de calidad

- Fecha: ${new Date().toISOString()}
- Herramientas: ESLint ${ESLint.version} (regla complexity), Vitest con @vitest/coverage-v8, script scripts/metricas.mjs
- Alcance: src/ (${results.length} archivos)

## Resumen

| Métrica | Valor | Umbral (plan SQA) |
| --- | --- | --- |
| Tamaño | ${totalLoc} líneas de código (${fixed(kloc, 3)} KLOC) | — |
| Complejidad ciclomática promedio por función | ${fixed(totalComplexity / Math.max(1, totalFunctions))} | ≤ 5 |
| Complejidad ciclomática máxima | ${Math.max(...rows.map(([, m]) => m.max))} | ≤ 15 |
| Cobertura de líneas (lógica de seguridad) | ${coverage ? pct(coverage.lines) : "corre pnpm test:cobertura"} | ≥ 90 % |
| Cobertura de ramas | ${coverage ? pct(coverage.branches) : "—"} | ≥ 80 % |
| Defectos registrados | ${defects} | — |
| Densidad de defectos | ${fixed(defects / kloc)} defectos/KLOC | ≤ 5 defectos/KLOC |
| Deuda técnica (SAST pendiente) | ${pending.length} hallazgos, ${sastMinutes} min | 0 |
| Deuda técnica registrada | ${manualDebt.length} ítems, ${manualHours} h | — |

## Complejidad ciclomática por módulo

| Módulo | Archivos | Líneas de código | Funciones | Promedio | Máxima | Función más compleja |
| --- | --- | --- | --- | --- | --- | --- |
${rows
  .map(
    ([name, m]) =>
      `| ${name} | ${m.files} | ${m.loc} | ${m.functions} | ${fixed(m.total / Math.max(1, m.functions))} | ${m.max} | ${m.worst || "—"} |`
  )
  .join("\n")}

## Procedimiento de cálculo

- **Complejidad ciclomática (McCabe):** número de caminos independientes de una función = 1 + decisiones
  (if, ?:, &&, ||, ??, case, for, while, catch). ESLint la calcula con la regla \`complexity\` puesta en
  máximo 0, que informa el valor de cada función. Por módulo se dan el promedio y la máxima.
- **Líneas de código:** líneas de src/ sin contar las vacías ni los comentarios. KLOC = líneas ÷ 1000.
- **Cobertura:** Vitest con el proveedor v8 instrumenta src/lib/security y src/lib/format.ts mientras
  corren las pruebas de tests/. Cobertura = líneas (o ramas) ejecutadas ÷ líneas (o ramas) totales.
- **Densidad de defectos:** defectos registrados en docs/calidad/defectos.md ÷ KLOC.
- **Deuda técnica:** hallazgos del SAST sin corregir, con el tiempo de remedio por defecto de SonarQube
  (5 minutos por aviso, 15 por error), más la deuda registrada a mano en docs/calidad/deuda.md.
`;

const dir = path.join(ROOT, "docs", "evidencias", "A5-metricas");
mkdirSync(dir, { recursive: true });
writeFileSync(path.join(dir, "metricas.md"), report);
console.log(`Métricas guardadas en docs/evidencias/A5-metricas/metricas.md (${fixed(kloc, 3)} KLOC, ${defects} defectos).`);
