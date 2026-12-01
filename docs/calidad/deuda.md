# Deuda técnica registrada

Lo que se decidió dejar para después, con el esfuerzo estimado para resolverlo. `pnpm metricas` suma
la última columna. La deuda que encuentra el SAST se calcula aparte, en el mismo reporte.

| ID | Deuda | Por qué se dejó | Riesgo si no se paga | Esfuerzo (h) |
| --- | --- | --- | --- | --- |
| T1 | Las vistas de análisis (panel, partidos, mercados, cartera, rendimiento, modelos, alertas) usan datos de ejemplo de `src/lib/mock-data.ts` | Se priorizaron las cuentas y la seguridad; los datos reales necesitan una API de cuotas de pago | La aplicación no sirve todavía para analizar partidos reales | 40 |
| T2 | No hay pruebas de integración de las rutas de la API; solo de la lógica pura | Las rutas dependen de Next.js y de la sesión; se probaron a mano y con un recorrido de 23 comprobaciones | Un cambio en una ruta puede romper el control de acceso sin que una prueba lo note | 12 |
| T3 | Algunos controles de Ajustes (capital, fracción de Kelly, avisos, pausa de 30 días) no se guardan en el servidor | Vienen del prototipo y no son parte de la seguridad | El usuario cree que guardó una preferencia que se pierde al recargar | 6 |
| T4 | El registro de seguridad no se envía a un Wazuh en funcionamiento; se dejó el formato y las reglas listas | Instalar Wazuh exige un servidor Linux aparte | Las alertas solo se ven en la vista Seguridad, no en una consola central | 8 |
| T6 | Dos funciones pasan la complejidad ciclomática máxima de 15: `Terminal` (19, `src/components/app/terminal.tsx`) y `POST` de inicio de sesión (16, `src/app/api/auth/entrar/route.ts`) | Su complejidad cognitiva sí está por debajo de 15 y pasa el quality gate; dividirlas exige rehacer la navegación y el flujo de bloqueo | Más difícil de probar y de cambiar sin romper algo | 6 |
| T5 | El respaldo diario no está programado; se corre a mano con `pnpm respaldo` | Programarlo es una tarea del sistema operativo del servidor donde se publique | Si nadie lo corre, un daño de la base pierde los datos desde el último respaldo | 1 |
