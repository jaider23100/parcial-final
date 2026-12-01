# Documentación y evidencias de LaCASA

Mapa de la lista de chequeo: cada ítem, con su documento y su evidencia en el repositorio.

## Calidad del Software

| ID | Documento | Evidencia |
| --- | --- | --- |
| A1 | `docs/plan_sqa.pdf` (fuente: `docs/calidad/plan_sqa.md`) | — |
| A2 | `docs/calidad/vv.md` | Pruebas en `tests/` |
| A3 | `docs/calidad/iso25010.md` | Valores medidos el 30/11/2026 |
| A4 | `docs/calidad/sast.md` | `docs/evidencias/A4-sast/reporte-inicial.md`, `reporte-final.md`, `eslint.config.mjs` |
| A5 | `docs/calidad/metricas.md` | `docs/evidencias/A5-metricas/`, `docs/calidad/defectos.md`, `docs/calidad/deuda.md` |
| A6 | `docs/calidad/ci.md` | `.gitlab-ci.yml`, `.github/workflows/ci.yml` |
| A7 | `docs/calidad/cmmi.md` | — |
| A8 | `docs/calidad/configuracion.md` | `git log --graph --all`, `git tag -n` |

## Seguridad del Software

| ID | Documento | Evidencia |
| --- | --- | --- |
| B1 | `docs/seguridad/stride.md` | Diagrama de flujo de datos, matriz CIA y matriz de riesgos |
| B2 | `docs/seguridad/owasp_top10.md` | Referencias a archivos de código |
| B3 | `docs/seguridad/autenticacion.md` | `tests/policy.test.ts` |
| B4 | `docs/seguridad/gestion_claves.md` | `src/lib/security/crypto.ts`, `scripts/claves.mjs`, `scripts/certificado.mjs` |
| B5 | `docs/seguridad/validacion.md` | `tests/validation.test.ts`, `tests/sql-injection.test.ts` |
| B6 | `docs/seguridad/dast_zap.md` | `docs/evidencias/B6-dast/` (pendiente) |
| B7 | `docs/seguridad/monitoreo.md` | `docs/evidencias/B7-monitoreo/`, `docs/wazuh/` |
| B8 | `docs/seguridad/secretos_sca.md` | `docs/evidencias/B8-sca/`, `.env.example` |
| B9 | `docs/seguridad/ley1581.md` | `/privacidad` y Ajustes en la aplicación |

## Ética y Vigilancia Tecnológica

| ID | Documento | Evidencia |
| --- | --- | --- |
| C1 | `docs/etica/licencias.md` | `LICENSE`, `docs/evidencias/C1-licencias/` |
| C2 | `docs/etica/propiedad_etica.md` | — |
| C3 | `docs/etica/vigilancia.md` | — |

## Regenerar las evidencias

```bash
pnpm sast --reporte final       # reporte SAST
pnpm test:cobertura             # cobertura (coverage/)
pnpm metricas                   # métricas en docs/evidencias/A5-metricas/
pnpm audit                      # SCA
pnpm licenses list --prod       # inventario de licencias
```
