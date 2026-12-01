# Análisis estático (SAST) — LaCASA

Ítem A4 de la lista de chequeo.

## Herramienta y por qué

LaCASA está escrita en TypeScript. Checkstyle es para Java y Bandit para Python, así que no aplican.
De las tres herramientas que pide la lista, la que sirve es SonarQube. Para no depender de montar un
servidor de SonarQube, se usan sus mismas reglas para JavaScript y TypeScript, que SonarSource publica
como **eslint-plugin-sonarjs**. Se complementan con **eslint-plugin-security**, que busca patrones
inseguros en Node.js. Las dos corren dentro de ESLint.

- Configuración: `eslint.config.mjs`
- Ejecución y quality gate: `pnpm sast` (`scripts/sast.mjs`)
- Reportes: `docs/evidencias/A4-sast/reporte-inicial.md` y `reporte-final.md`. Cada reporte indica la
  fecha, la herramienta y su versión.

## Quality gate

| Condición | Máximo |
| --- | --- |
| Errores (incluye bugs, vulnerabilidades y code smells graves de SonarJS) | 0 |
| Hallazgos de eslint-plugin-security | 0 |
| Funciones con complejidad cognitiva mayor a 15 | 0 |

Si una condición falla, `pnpm sast` termina con error y el pipeline se detiene.

## Resultado inicial y final

| | Inicial | Final |
| --- | --- | --- |
| Hallazgos totales | 31 | 0 |
| Errores | 9 | 0 |
| Hallazgos de seguridad | 22 | 0 |
| Complejidad cognitiva > 15 | 1 | 0 |
| Quality gate | Falla | Pasa |

## Qué se hizo con cada hallazgo

| Regla | Cantidad | Clasificación | Acción |
| --- | --- | --- | --- |
| `sonarjs/super-linear-regex` y `security/detect-unsafe-regex` | 4 | Vulnerabilidad real (ReDoS): un correo largo y mal formado podía dejar el servidor ocupado | Se reescribieron la validación del correo, la del nombre y el separador de miles sin cuantificadores anidados. Pruebas de tiempo en `tests/validation.test.ts`. Defecto D8 |
| `security/detect-object-injection` | 14 | 1 real, 13 falsos positivos | Real: el llavero de cifrado se indexaba con el id que trae el dato cifrado, que puede venir alterado; pasó a ser un `Map` (defecto D9). Los otros 13 eran índices numéricos de arreglos o llaves constantes. La regla se desactivó con la justificación escrita en `eslint.config.mjs`, porque su tasa de falsos positivos es muy alta |
| `security/detect-non-literal-fs-filename` | 6 | Falsos positivos | Las rutas salen de constantes del proyecto, no de datos del usuario. Se desactivó la regla para `scripts/` (herramientas del administrador) y con un comentario puntual en `src/lib/server/audit.ts` |
| `sonarjs/no-nested-conditional` | 4 | Code smell | Se separaron los ternarios anidados en funciones o componentes con retornos tempranos (`HouseList`, `EventsTable`) |
| `sonarjs/cognitive-complexity` | 1 | Code smell | La animación de la portada (`hero.tsx`) se dividió en `spawn`, `bounce` y `land`: de 21 a menos de 15 |
| `sonarjs/no-nested-template-literals` | 2 | Code smell | Se reescribieron con concatenación simple |

## Riesgo residual

Ningún hallazgo del SAST queda abierto. Lo que el SAST no ve, como la lógica de negocio o la
configuración en ejecución, lo cubren las pruebas (`tests/`) y el DAST con OWASP ZAP
(`docs/seguridad/dast_zap.md`).
