# Métricas de calidad — análisis

Ítem A5 de la lista de chequeo. Los valores y el procedimiento de cálculo salen de `pnpm metricas` y
están en `docs/evidencias/A5-metricas/metricas.md`. La cobertura inicial y la final están en
`cobertura-inicial.txt` y `cobertura-final.txt`, en la misma carpeta.

## Resumen

| Métrica | Valor | Umbral | Lectura |
| --- | --- | --- | --- |
| Tamaño | 4,938 KLOC en `src/` | — | Proyecto pequeño, la mitad es interfaz (`src/components/app`) |
| Complejidad ciclomática promedio | 2,40 por función | ≤ 5 | Funciones cortas y con pocas decisiones |
| Complejidad ciclomática máxima | 19 | ≤ 15 | No cumple: `Terminal` (19) y el inicio de sesión (16). Deuda T6 |
| Cobertura de líneas (lógica de seguridad) | 97,40 % → 100 % | ≥ 90 % | Subió al probar `traps.ts` y las utilidades de `crypto.ts` |
| Cobertura de funciones | 88,57 % → 100 % | ≥ 90 % | La medición inicial no cumplía el umbral |
| Cobertura de ramas | 92,30 % → 97,11 % | ≥ 80 % | Las 3 ramas sin cubrir son mensajes de error de `policy.ts` y `totp.ts` |
| Densidad de defectos | 2,03 defectos/KLOC | ≤ 5 | 10 defectos registrados, todos corregidos |
| Deuda técnica del SAST | 0 min | 0 | No quedan hallazgos abiertos |
| Deuda técnica registrada | 6 ítems, 73 h | — | La mayor es T1: las vistas de análisis siguen con datos de ejemplo |

## Análisis

- **La complejidad está concentrada en dos lugares.** `src/app/api` tiene el promedio más alto (6,72)
  porque cada ruta valida, autoriza, registra y responde en la misma función. Es una complejidad
  esperable, pero la ruta de inicio de sesión (16) conviene dividirla en «verificar contraseña» y
  «decidir bloqueo». `Terminal` (19) junta la navegación, el atajo de teclado y la calculadora.
- **La cobertura se mide donde importa.** Se instrumenta `src/lib/security` y `src/lib/format.ts`, que es
  lógica pura. Las rutas de la API y las pantallas no tienen pruebas automáticas: se verificaron a mano
  (deuda T2). Por eso el 100 % de cobertura no significa que todo LaCASA esté probado.
- **Origen de los defectos.** De los 10 defectos, 3 los encontraron las herramientas automáticas:
  las pruebas negativas encontraron D7 y el SAST encontró D8 y D9. Las herramientas se pagaron solas en
  la primera corrida.
- **Densidad.** 2,03 defectos/KLOC es bajo, pero el número depende de cuántos defectos se registren. Al
  sumar las pruebas de integración de la API (deuda T2) es probable que aparezcan más.
