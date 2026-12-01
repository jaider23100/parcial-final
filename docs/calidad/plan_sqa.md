# Plan de aseguramiento de la calidad del software (SQA) — LaCASA

Versión 1.0 · 30 de noviembre de 2026 · Ítem A1 de la lista de chequeo.

## 1. Propósito y alcance

Este plan define cómo el equipo asegura la calidad de LaCASA, una aplicación web (Next.js 16, React 19,
SQLite) que compara la probabilidad estimada de un resultado deportivo con lo que paga cada casa de
apuestas, y que guarda cuentas de usuarios, segundos factores, cuentas de casas cifradas y límites de juego
responsable. Aplica a todo el código del repositorio, a sus dependencias y a la documentación de `docs/`.

## 2. Objetivos de calidad

| ID | Objetivo | Característica ISO/IEC 25010 | Cómo se mide | Meta |
| --- | --- | --- | --- | --- |
| OC1 | Ningún dato sensible se guarda en claro | Seguridad · confidencialidad | Revisión de la base y pruebas de `tests/crypto.test.ts` | 100 % de campos sensibles cifrados |
| OC2 | Solo el dueño accede a sus datos | Seguridad · integridad, autenticidad | Pruebas de acceso denegado y registro `acceso_denegado` | 0 accesos ajenos |
| OC3 | El código nuevo no introduce vulnerabilidades conocidas | Seguridad | `pnpm sast` y `pnpm audit` | 0 hallazgos |
| OC4 | La lógica crítica está probada | Mantenibilidad · capacidad de prueba | Cobertura de `src/lib/security` | ≥ 90 % de líneas, ≥ 80 % de ramas |
| OC5 | El código es fácil de cambiar | Mantenibilidad · modificabilidad | Complejidad ciclomática y cognitiva | Promedio ≤ 5, máximo ≤ 15 |
| OC6 | La aplicación responde rápido | Eficiencia de desempeño · comportamiento temporal | Tiempo de respuesta medido | p95 < 500 ms en páginas y API |
| OC7 | Los datos sobreviven a una falla | Fiabilidad · recuperabilidad | `pnpm respaldo` con verificación | Respaldo íntegro y restaurable |

## 3. Roles y responsabilidades

| Rol | Responsabilidad |
| --- | --- |
| Líder de calidad | Mantiene este plan, revisa el quality gate antes de cada versión y aprueba la unión a `main` |
| Desarrollador | Escribe el código con sus pruebas, corre `pnpm check` antes de cada commit y registra los defectos que encuentra |
| Responsable de seguridad | Revisa el modelo de amenazas, el registro de seguridad, el reporte SCA y los hallazgos de SAST y DAST |
| Revisor | Revisa cada rama de otro integrante antes de unirla a `main` |

En un equipo de 2 o 3 personas, cada integrante asume más de un rol. Lo que no cambia es que quien
escribe un cambio no es quien lo revisa.

## 4. Métricas

Se calculan con `pnpm test:cobertura && pnpm metricas`. El procedimiento detallado está en
`docs/evidencias/A5-metricas/metricas.md`.

- Complejidad ciclomática por módulo (promedio y máximo).
- Complejidad cognitiva por función (quality gate del SAST).
- Cobertura de líneas y de ramas.
- Densidad de defectos: defectos de `docs/calidad/defectos.md` ÷ KLOC.
- Deuda técnica: hallazgos SAST pendientes (en minutos) más la deuda de `docs/calidad/deuda.md` (en horas).
- Vulnerabilidades en dependencias (`pnpm audit`).

## 5. Criterios de aceptación (quality gate)

Un cambio solo entra a `main` si cumple todo esto. `pnpm check` y el pipeline de CI lo comprueban solos:

1. Compila sin errores de tipos (`tsc --noEmit`) y el build de producción termina.
2. Todas las pruebas pasan y la cobertura cumple los umbrales de OC4.
3. El SAST pasa: 0 errores, 0 hallazgos de seguridad y ninguna función con complejidad cognitiva mayor a 15.
4. `pnpm audit` no reporta vulnerabilidades.
5. Cada ruta que cambia datos usa `rejectForeignOrigin` y `requireApiSession` (revisión del par).
6. Ningún secreto entra al repositorio: `.env.local` y `data/` están en `.gitignore`.

## 6. Flujo de trabajo

1. Se crea una rama `feature/<tema>` desde `main` (ver `docs/calidad/configuracion.md`).
2. Se programa el cambio junto con sus pruebas. Una prueba negativa por cada entrada nueva.
3. Se corre `pnpm check` en local.
4. Se hace commit con el formato Conventional Commits.
5. Se sube la rama. El pipeline corre build → test → sast → report.
6. Otro integrante revisa el cambio con la lista del punto 5.
7. Se une a `main` con `git merge --no-ff`, para que la rama quede visible en el historial.
8. Al cerrar una versión se crea un tag `vX.Y.Z` y se repiten el DAST con OWASP ZAP y las métricas.

## 7. Gestión de defectos

Todo defecto se anota en `docs/calidad/defectos.md` con su severidad, cómo se detectó, la corrección y
el commit. Un defecto de severidad alta bloquea la versión hasta que se corrija.

## 8. Herramientas

| Propósito | Herramienta |
| --- | --- |
| Control de versiones | Git (GitHub o GitLab) |
| Integración continua | GitLab CI (`.gitlab-ci.yml`) o GitHub Actions (`.github/workflows/ci.yml`) |
| Pruebas y cobertura | Vitest 5 con @vitest/coverage-v8 |
| SAST | ESLint con eslint-plugin-sonarjs (reglas de SonarQube para JS/TS) y eslint-plugin-security |
| SCA | `pnpm audit` |
| DAST | OWASP ZAP |
| Monitoreo | Registro de seguridad en JSON y reglas de Wazuh (`docs/wazuh/`) |
