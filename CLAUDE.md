@AGENTS.md

# LaCASA — contexto del proyecto

Aplicación web de análisis de apuestas deportivas. Frase: **"La casa siempre gana.
Ponte de su lado."** Muestra la probabilidad estimada de un mercado frente a lo que
paga cada casa, para ver dónde hay ventaja. **Nunca promete ganar**: es una
herramienta para aprender a leer probabilidades. Todo el UI en español.

## Cómo correr
- `pnpm dev` (Next 16 + Turbopack, puerto 3000). El gestor es **pnpm**, no npm.
- `pnpm exec tsc --noEmit` para revisar tipos · `pnpm lint`.
- `pnpm-workspace.yaml` lista en `allowBuilds` las únicas dependencias autorizadas a
  ejecutar scripts de instalación (pnpm las bloquea por defecto).

## Estado actual
**Puro frontend con datos inventados. No hay backend, ni modelo, ni cuentas.**
Todos los números salen de `src/lib/mock-data.ts` y son coherentes entre pantallas:
la misma apuesta (Girona — Real Betis) aparece en el panel, en la cartera y en las
alertas. Cuando exista el backend, ese archivo es lo único que hay que reemplazar.

## Estructura
- `src/app/page.tsx` — portada (hero con máquina de Galton en canvas, ticker, FAQ).
- `src/app/app/page.tsx` — la aplicación: 9 vistas (panel, partido, mercados,
  cartera, rendimiento, casas, modelos, alertas, ajustes).
- `src/components/app/terminal.tsx` — armazón: barra lateral, paleta de comandos
  (Ctrl+K), tema invertible, densidad de tabla, confirmación y aviso.
- `src/styles/landing.css` y `src/styles/app.css` — CSS del prototipo aprobado,
  copiado tal cual. Cada uno se importa solo en su ruta porque comparten nombres de
  clase (`.btn`, `.mono`, `.wrap`) con valores distintos.
- `src/lib/format.ts` — formato colombiano sin `Intl`, para que servidor y navegador
  generen el mismo texto (si no, React se queja al hidratar).

## Diseño (no improvisar)
El diseño viene de `C:\Users\SERGIO\Documents\La Casa - Prototipo` (app.html,
index.html, guia.html), que es el **diseño definitivo aprobado**. Reglas que explica
la guía: todo blanco y negro (sin color, el peso y el tamaño hacen la jerarquía); el
negro es el acento, racionado a tres apariciones por pantalla; sin verde ni rojo
(ventaja alta = relleno negro con ▲, ventaja corta = solo contorno, sin ventaja =
gris con ▼); tipografías Archivo (texto) y Martian Mono (solo etiquetas de 10 px en
mayúsculas), cargadas con `next/font`.
