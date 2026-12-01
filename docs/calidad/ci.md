# Pruebas automatizadas e integración continua

Ítem A6 de la lista de chequeo.

## Pipeline

El mismo pipeline está escrito para las dos plataformas, y se usa el de la plataforma donde quede el
repositorio:

- GitLab: `.gitlab-ci.yml`
- GitHub: `.github/workflows/ci.yml`

| Etapa | Qué hace | Falla si |
| --- | --- | --- |
| build | `tsc --noEmit` y `pnpm build` | hay errores de tipos o el build de producción no termina |
| test | `pnpm test:cobertura`: 103 pruebas con cobertura | una prueba falla o la cobertura baja del umbral |
| sast | `scripts/sast.mjs --reporte ci` y `pnpm audit` | el quality gate del SAST falla o hay una vulnerabilidad en dependencias |
| report | `pnpm metricas` y publica los reportes como artefactos | — |

Cada etapa depende de la anterior: si el build falla, no se prueba; si las pruebas fallan, no se analiza.

## Ejecución

En local, el mismo control corre con un solo comando:

```bash
pnpm check
```

`pnpm check` ejecuta los tipos, el SAST con su quality gate, las pruebas con cobertura y `pnpm audit`.
La ejecución exitosa se ve en la pestaña CI/CD (GitLab) o Actions (GitHub) después del primer `git push`.
Hay que guardar la captura de esa ejecución en `docs/evidencias/A6-ci/`.

Las variables `LACASA_DATA_KEYS` del pipeline son una llave de prueba de ceros, solo para que el build
arranque. No cifran ningún dato real y no sirven para leer la base de nadie.
