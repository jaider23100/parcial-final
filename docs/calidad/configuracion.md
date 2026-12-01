# Gestión de configuración

Ítem A8 de la lista de chequeo.

## Estrategia de ramas

Se usa un flujo simple basado en ramas de funcionalidad (feature branching):

- `main`: siempre estable. Solo recibe merges de ramas que pasaron `pnpm check` y la revisión de un par.
- `feature/<tema>`: una rama por funcionalidad o por ítem de la lista de chequeo. Se crea desde `main` y
  se une con `git merge --no-ff`, para que la rama quede visible en el historial.
- `fix/<tema>`: correcciones urgentes sobre `main`, con el mismo proceso.

Ramas usadas hasta ahora: `feature/ley-1581`, `feature/validacion-entradas`, `feature/calidad-sast-ci`,
`feature/monitoreo-licencias` y `feature/documentacion`.

## Convención de commits

Desde la versión v0.1.0 se usa [Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/):

```
<tipo>(<alcance>): <descripción en español, en presente>
```

| Tipo | Uso |
| --- | --- |
| `feat` | Funcionalidad nueva |
| `fix` | Corrección de un defecto (anotar en `docs/calidad/defectos.md`) |
| `docs` | Solo documentación |
| `test` | Solo pruebas |
| `refactor` | Cambio de código que no cambia el comportamiento |
| `chore` | Dependencias, configuración y herramientas |

Ejemplo real: `feat(validacion): reúne la validación de entradas y agrega pruebas negativas`.

## Tags de versión

Se usa versionado semántico (`vMAYOR.MENOR.PARCHE`) con tags anotados:

| Tag | Contenido |
| --- | --- |
| `v0.1.0` | Servidor con cuentas, cifrado, segundo factor y registro de seguridad |
| `v1.0.0` | Versión evaluada: Ley 1581, validación, SAST, CI, monitoreo y documentación |

Comandos:

```bash
git log --oneline --graph --all   # historial con las ramas
git tag -n                        # tags con su descripción
```

## Elementos de configuración

El código (`src/`, `scripts/`, `tests/`), la configuración (`package.json`, `pnpm-lock.yaml`,
`pnpm-workspace.yaml`, `eslint.config.mjs`, `vitest.config.mts`, los pipelines) y la documentación
(`docs/`) van en Git. Los secretos y los datos **no** van: `.env.local`, `data/` y `certificates/` están en
`.gitignore`. `pnpm-lock.yaml` fija la versión exacta de cada dependencia, para que todos instalen lo mismo.
