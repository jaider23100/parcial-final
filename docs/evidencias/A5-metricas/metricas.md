# Métricas de calidad

- Fecha: 2026-12-01T01:46:01.898Z
- Herramientas: ESLint 9.39.5 (regla complexity), Vitest con @vitest/coverage-v8, script scripts/metricas.mjs
- Alcance: src/ (64 archivos)

## Resumen

| Métrica | Valor | Umbral (plan SQA) |
| --- | --- | --- |
| Tamaño | 4938 líneas de código (4,938 KLOC) | — |
| Complejidad ciclomática promedio por función | 2,40 | ≤ 5 |
| Complejidad ciclomática máxima | 19 | ≤ 15 |
| Cobertura de líneas (lógica de seguridad) | 100.00 % (154/154) | ≥ 90 % |
| Cobertura de ramas | 97.11 % (101/104) | ≥ 80 % |
| Defectos registrados | 10 | — |
| Densidad de defectos | 2,03 defectos/KLOC | ≤ 5 defectos/KLOC |
| Deuda técnica (SAST pendiente) | 0 hallazgos, 0 min | 0 |
| Deuda técnica registrada | 6 ítems, 73 h | — |

## Complejidad ciclomática por módulo

| Módulo | Archivos | Líneas de código | Funciones | Promedio | Máxima | Función más compleja |
| --- | --- | --- | --- | --- | --- | --- |
| src/app (páginas) | 6 | 347 | 8 | 1,88 | 5 | src/app/entrar/page.tsx:11 |
| src/app/api | 13 | 410 | 18 | 6,72 | 16 | src/app/api/auth/entrar/route.ts:13 |
| src/components/(raíz) | 1 | 11 | 1 | 2,00 | 2 | src/components/brand-mark.tsx:9 |
| src/components/app | 18 | 2478 | 177 | 1,96 | 19 | src/components/app/terminal.tsx:133 |
| src/components/auth | 3 | 215 | 13 | 2,08 | 8 | src/components/auth/login-form.tsx:7 |
| src/components/landing | 3 | 349 | 30 | 2,20 | 8 | src/components/landing/hero.tsx:120 |
| src/lib (raíz) | 4 | 279 | 10 | 1,60 | 4 | src/lib/format.ts:7 |
| src/lib/client | 1 | 22 | 2 | 4,50 | 8 | src/lib/client/api.ts:4 |
| src/lib/security | 5 | 253 | 28 | 3,07 | 8 | src/lib/security/policy.ts:90 |
| src/lib/server | 9 | 522 | 40 | 2,35 | 9 | src/lib/server/audit.ts:48 |
| src/proxy.ts | 1 | 52 | 3 | 3,00 | 4 | src/proxy.ts:48 |

## Procedimiento de cálculo

- **Complejidad ciclomática (McCabe):** número de caminos independientes de una función = 1 + decisiones
  (if, ?:, &&, ||, ??, case, for, while, catch). ESLint la calcula con la regla `complexity` puesta en
  máximo 0, que informa el valor de cada función. Por módulo se dan el promedio y la máxima.
- **Líneas de código:** líneas de src/ sin contar las vacías ni los comentarios. KLOC = líneas ÷ 1000.
- **Cobertura:** Vitest con el proveedor v8 instrumenta src/lib/security y src/lib/format.ts mientras
  corren las pruebas de tests/. Cobertura = líneas (o ramas) ejecutadas ÷ líneas (o ramas) totales.
- **Densidad de defectos:** defectos registrados en docs/calidad/defectos.md ÷ KLOC.
- **Deuda técnica:** hallazgos del SAST sin corregir, con el tiempo de remedio por defecto de SonarQube
  (5 minutos por aviso, 15 por error), más la deuda registrada a mano en docs/calidad/deuda.md.
