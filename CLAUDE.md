@AGENTS.md

# LaCASA — contexto del proyecto

Aplicación web de análisis de apuestas deportivas. Frase: **"La casa siempre gana.
Ponte de su lado."** Muestra la probabilidad estimada de un mercado frente a lo que
paga cada casa, para ver dónde hay ventaja. **Nunca promete ganar**: es una
herramienta para aprender a leer probabilidades. Todo el UI en español.

## Cómo correr
- Node >= 22.13 (usa `node:sqlite`). Gestor: **pnpm**, no npm.
- Primera vez: `pnpm install`, `pnpm claves` (crea `.env.local` con las llaves).
- `pnpm dev` (puerto 3000) · `pnpm dev:https` (HTTPS local con certificado propio).
- `pnpm check` = tipos + lint + pruebas (Vitest) + `pnpm audit`. Debe quedar en verde.
- `pnpm admin <correo>` da el rol de administrador · `pnpm respaldo` copia y
  verifica la base · `pnpm claves --rotar` crea una llave nueva y re-cifra todo.
- `pnpm-workspace.yaml`: `allowBuilds` (únicas dependencias con scripts de
  instalación) y `overrides` (versiones corregidas de dependencias indirectas).

## Estado actual
El análisis (panel, partidos, mercados, cartera, rendimiento, modelos, alertas)
sigue con datos inventados de `src/lib/mock-data.ts`. **Las cuentas sí son
reales**: registro, sesión, segundo factor, casas conectadas, límites y registro
de seguridad viven en el servidor, en SQLite (`data/`, fuera de Git).

## Estructura
- `src/app/page.tsx` — portada · `src/app/entrar`, `src/app/registro` — acceso.
- `src/app/app/page.tsx` — la aplicación; exige sesión (`requireSession`).
- `src/app/api/` — rutas del servidor: auth, mfa, casas, limites, cuenta,
  seguridad/eventos, salud (Nagios), trampa y v1 (honeypots).
- `src/proxy.ts` — CSP con nonce, cabeceras de seguridad, rutas trampa y
  redirección de `/app` sin cookie. No importa módulos `server-only`.
- `src/lib/security/` — lógica pura y probada: AES-256-GCM (`crypto.ts`), TOTP
  RFC 6238 (`totp.ts`), RBAC/ABAC, límite de intentos y contraseñas (`policy.ts`).
- `src/lib/server/` — base y migraciones (`db.ts`), sesiones, contraseñas
  Argon2id, llaves, registro de seguridad (base + `data/logs/seguridad.jsonl`).
- `src/components/app/terminal.tsx` — armazón de la aplicación.
- `src/styles/landing.css` y `src/styles/app.css` — CSS del prototipo; cada uno se
  importa solo en su ruta porque comparten nombres de clase.
- `tests/` — pruebas de los módulos de seguridad.

## Reglas de seguridad que no se rompen
- Contraseñas: solo hash Argon2id. Datos sensibles: AES-256-GCM con `aad` atado a
  fila y campo. Llaves solo en `.env.local`, nunca en el código.
- Cada ruta que cambia datos: `rejectForeignOrigin` (CSRF) y `requireApiSession`.
  Las cuentas de casas exigen `mfa: true` y son solo de su dueño (ABAC).
- Todo evento de seguridad pasa por `audit()`; nunca se anotan claves ni códigos.
- Una migración de esquema nueva se agrega al final de `MIGRATIONS`; no se editan
  las viejas.

## Diseño
Viene de `La Casa - Prototipo` (diseño aprobado): blanco y negro, Archivo +
Martian Mono. Excepción aprobada después: la ventaja va en verde (a favor) y rojo
(en contra), conservando ▲▼ para quien no distingue colores.
