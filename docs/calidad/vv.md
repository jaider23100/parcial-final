# Verificación y validación (V&V) — LaCASA

Ítem A2 de la lista de chequeo.

- **Verificación:** ¿se construyó bien el producto? Revisa que el software cumpla su especificación.
- **Validación:** ¿se construyó el producto correcto? Revisa que resuelva lo que el usuario necesita.

| ID | Actividad | Tipo | Técnica | Qué se revisa | Responsable | Evidencia | Resultado |
| --- | --- | --- | --- | --- | --- | --- | --- |
| VV1 | Revisión de tipos | Verificación | Estática, automática | Que el código cumpla los contratos de TypeScript | Desarrollador | `tsc --noEmit` en `pnpm check` y en CI | Sin errores |
| VV2 | Análisis estático (SAST) | Verificación | Estática, automática | Defectos, vulnerabilidades y complejidad | Responsable de seguridad | `docs/evidencias/A4-sast/` | 31 hallazgos → 0 |
| VV3 | Pruebas unitarias | Verificación | Dinámica, automática | Cifrado, TOTP (vectores del RFC 6238), RBAC/ABAC, límites, bloqueo | Desarrollador | `tests/*.test.ts` | 103 pruebas pasan |
| VV4 | Pruebas negativas | Verificación | Dinámica, automática | Rechazo de XSS, inyección SQL, caracteres de control y rangos | Desarrollador | `tests/validation.test.ts`, `tests/sql-injection.test.ts` | Encontró el defecto D7 |
| VV5 | Medición de cobertura | Verificación | Dinámica, automática | Que las pruebas ejecuten la lógica crítica | Líder de calidad | `docs/evidencias/A5-metricas/` | 88,57 % → 100 % de funciones |
| VV6 | Análisis de dependencias (SCA) | Verificación | Estática, automática | Vulnerabilidades conocidas en librerías | Responsable de seguridad | `docs/evidencias/B8-sca/` | 0 vulnerabilidades |
| VV7 | Revisión de código entre pares | Verificación | Estática, manual | Lista del quality gate (`plan_sqa.md`, punto 5) | Revisor | Ramas `feature/*` unidas a `main` | Por cada rama |
| VV8 | Recorrido de la API | Verificación | Dinámica, manual | 23 comprobaciones: CSRF, sesión, MFA, cifrado, bloqueo, trampas | Responsable de seguridad | Registro de seguridad | 23 de 23 correctas |
| VV9 | Ataques simulados | Verificación | Dinámica, manual | Que el monitoreo detecte fuerza bruta, escaneo, credencial señuelo y CSRF | Responsable de seguridad | `docs/evidencias/B7-monitoreo/` | Todos registrados |
| VV10 | DAST con OWASP ZAP | Verificación | Dinámica, automática | Vulnerabilidades de la aplicación en ejecución | Responsable de seguridad | `docs/seguridad/dast_zap.md` | Pendiente de ejecutar |
| VV11 | Prueba del respaldo | Validación | Dinámica, manual | Que una copia de la base se pueda abrir y esté completa | Líder de calidad | `pnpm respaldo` | Íntegro, usuarios completos |
| VV12 | Recorrido del usuario | Validación | Dinámica, manual | Registrarse, activar el segundo factor con el celular, conectar una casa, poner límites, salir y volver a entrar | Equipo | Prueba en el navegador | Flujo completo sin errores |
| VV13 | Juego responsable | Validación | Revisión con el usuario | Que subir un límite espere 24 h y bajarlo sea inmediato | Equipo | `tests/policy.test.ts` y prueba manual | Cumple |
| VV14 | Derechos del titular | Validación | Revisión contra la Ley 1581 | Que el usuario pueda consultar, corregir y suprimir sus datos | Responsable de seguridad | `/privacidad` y Ajustes | Cumple |
| VV15 | Validación del diseño | Validación | Revisión del prototipo aprobado | Que la interfaz respete el diseño aprobado (blanco y negro, Archivo y Martian Mono) | Equipo | Prototipo y aplicación | Cumple |
