# Reporte SAST (inicial)

- Fecha: 2026-12-01T01:21:15.322Z
- Herramienta: ESLint 9.39.5, eslint-plugin-sonarjs 4.2.3, eslint-plugin-security 4.2.1
- Alcance: src/, tests/, scripts/ (74 archivos, 6318 líneas)
- Configuración: eslint.config.mjs

## Quality gate

| Condición | Valor | Máximo | Resultado |
| --- | --- | --- | --- |
| Errores | 9 | 0 | Falla |
| Hallazgos de seguridad (security/*) | 22 | 0 | Falla |
| Funciones con complejidad cognitiva > 15 | 1 | 0 | Falla |

**Resultado: FALLA** (9 errores, 22 avisos).

## Hallazgos por regla

| Regla | Cantidad |
| --- | --- |
| security/detect-object-injection | 14 |
| security/detect-non-literal-fs-filename | 6 |
| sonarjs/no-nested-conditional | 4 |
| security/detect-unsafe-regex | 2 |
| sonarjs/super-linear-regex | 2 |
| sonarjs/no-nested-template-literals | 2 |
| sonarjs/cognitive-complexity | 1 |

## Detalle

| Archivo | Línea | Severidad | Regla | Mensaje |
| --- | --- | --- | --- | --- |
| src/components/app/terminal.tsx | 232 | aviso | security/detect-object-injection | Function Call Object Injection Sink |
| src/components/app/terminal.tsx | 335 | aviso | security/detect-object-injection | Generic Object Injection Sink |
| src/components/app/ui.tsx | 84 | error | sonarjs/no-nested-conditional | Extract this nested ternary operation into an independent statement. |
| src/components/app/views/casas.tsx | 101 | error | sonarjs/no-nested-conditional | Extract this nested ternary operation into an independent statement. |
| src/components/app/views/panel.tsx | 89 | error | sonarjs/no-nested-conditional | Extract this nested ternary operation into an independent statement. |
| src/components/app/views/seguridad.tsx | 112 | error | sonarjs/no-nested-conditional | Extract this nested ternary operation into an independent statement. |
| src/components/landing/hero.tsx | 68 | error | sonarjs/cognitive-complexity | Refactor this function to reduce its Cognitive Complexity from 21 to the 15 allowed. |
| src/components/landing/hero.tsx | 82 | aviso | security/detect-object-injection | Variable Assigned to Object Injection Sink |
| src/components/landing/hero.tsx | 104 | aviso | security/detect-object-injection | Generic Object Injection Sink |
| src/components/landing/hero.tsx | 123 | aviso | security/detect-object-injection | Generic Object Injection Sink |
| src/components/landing/hero.tsx | 123 | aviso | security/detect-object-injection | Generic Object Injection Sink |
| src/components/landing/hero.tsx | 126 | aviso | security/detect-object-injection | Generic Object Injection Sink |
| src/components/landing/hero.tsx | 128 | aviso | security/detect-object-injection | Generic Object Injection Sink |
| src/lib/format.ts | 7 | aviso | security/detect-unsafe-regex | Unsafe Regular Expression |
| src/lib/format.ts | 7 | error | sonarjs/super-linear-regex | Simplify this regular expression to reduce its runtime, as it has super-linear performance due to backtracking. |
| src/lib/security/crypto.ts | 52 | aviso | security/detect-object-injection | Variable Assigned to Object Injection Sink |
| src/lib/security/totp.ts | 56 | aviso | security/detect-object-injection | Generic Object Injection Sink |
| src/lib/security/validation.ts | 11 | aviso | security/detect-unsafe-regex | Unsafe Regular Expression |
| src/lib/security/validation.ts | 13 | error | sonarjs/super-linear-regex | Simplify this regular expression to reduce its runtime, as it has super-linear performance due to backtracking. |
| src/lib/server/audit.ts | 57 | aviso | security/detect-non-literal-fs-filename | Found mkdirSync from package "node:fs" with non literal argument at index 0 |
| src/lib/server/audit.ts | 58 | aviso | security/detect-non-literal-fs-filename | Found appendFileSync from package "node:fs" with non literal argument at index 0 |
| src/lib/server/keys.ts | 26 | aviso | security/detect-object-injection | Generic Object Injection Sink |
| scripts/claves.mjs | 28 | error | sonarjs/no-nested-template-literals | Refactor this code to not use nested template literals. |
| scripts/claves.mjs | 42 | aviso | security/detect-object-injection | Function Call Object Injection Sink |
| scripts/claves.mjs | 50 | aviso | security/detect-object-injection | Function Call Object Injection Sink |
| scripts/claves.mjs | 75 | aviso | security/detect-object-injection | Generic Object Injection Sink |
| scripts/respaldo.mjs | 49 | aviso | security/detect-non-literal-fs-filename | Found statSync from package "node:fs" with non literal argument at index 0 |
| scripts/sast.mjs | 15 | aviso | security/detect-non-literal-fs-filename | Found readFileSync from package "node:fs" with non literal argument at index 0 |
| scripts/sast.mjs | 47 | aviso | security/detect-non-literal-fs-filename | Found readFileSync from package "node:fs" with non literal argument at index 0 |
| scripts/sast.mjs | 50 | error | sonarjs/no-nested-template-literals | Refactor this code to not use nested template literals. |
| scripts/sast.mjs | 82 | aviso | security/detect-non-literal-fs-filename | Found writeFileSync from package "node:fs" with non literal argument at index 0 |
