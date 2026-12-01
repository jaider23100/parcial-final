# Gestión de secretos y dependencias — LaCASA

Ítem B8 de la lista de chequeo.

## Secretos

- Las llaves de cifrado viven solo en `.env.local`, que crea `pnpm claves` y que está en `.gitignore`
  (regla `.env*`). La base (`data/`) y los certificados (`certificates/`) también están fuera del
  repositorio.
- `.env.example` es la plantilla pública: tiene los nombres de las variables con valores de ejemplo.
- **Credencial señuelo.** `.env.example` incluye a propósito `LACASA_API_KEY_HEREDADA`, que parece una
  llave real pero no da acceso a nada. Si alguien la usa contra `/api/v1/*`, LaCASA responde 401 y
  registra un evento crítico (`honeypot_credencial`): significa que alguien está leyendo el repositorio
  para atacar. No es un secreto filtrado, es un honeytoken.
- La llave del pipeline de CI es de ceros y solo sirve para que el build arranque (ver
  `docs/seguridad/gestion_claves.md`).

Para revisar que ningún secreto real esté en el historial:

```bash
git log --all -p | grep -iE "LACASA_DATA_KEYS=v[0-9]+:[A-Za-z0-9+/]{20}"   # solo debe aparecer la llave de ceros del CI
```

## Análisis de dependencias (SCA)

| | Valor |
| --- | --- |
| Herramienta | `pnpm audit`, que consulta la base de avisos de seguridad de GitHub |
| Cuándo corre | En `pnpm check` y en la etapa `sast` del pipeline. Falla con cualquier vulnerabilidad, incluso de nivel bajo |
| Resultado inicial | Next.js con vulnerabilidades y 9 dependencias indirectas vulnerables (defecto D6) |
| Corrección | Next.js 16.4.6 y `overrides` en `pnpm-workspace.yaml` (brace-expansion, source-map-js, zod, minimatch) |
| Resultado final | 0 vulnerabilidades (`docs/evidencias/B8-sca/reporte-sca.md` y `.json`) |

Otros controles de la cadena de suministro:

- `pnpm-lock.yaml` fija la versión exacta y el hash de integridad de cada paquete. El pipeline instala con
  `--frozen-lockfile`.
- `allowBuilds` en `pnpm-workspace.yaml`: solo `unrs-resolver` puede ejecutar scripts al instalarse. Los
  demás paquetes no pueden correr código en la instalación, que es la vía de entrada del malware en npm.
