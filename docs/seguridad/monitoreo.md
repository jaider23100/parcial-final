# Monitoreo y registro — LaCASA

Ítem B7 de la lista de chequeo.

## Qué se registra

`src/lib/server/audit.ts` anota cada evento en dos lugares: la tabla `eventos` de la base (para la vista
Seguridad del administrador) y `data/logs/seguridad.jsonl` (una línea JSON por evento, el formato que lee
Wazuh con `log_format json`). Nunca se registran contraseñas ni códigos.

| Grupo | Eventos |
| --- | --- |
| Inicio de sesión | `registro`, `inicio_sesion`, `inicio_fallido`, `bloqueo_por_intentos`, `intento_bloqueado`, `cierre_sesion` |
| Segundo factor | `mfa_activado`, `mfa_correcto`, `mfa_fallido` |
| Cambios de privilegio | `cambio_de_rol` (lo escribe `scripts/admin.mjs`) |
| Acceso a datos personales | `datos_consultados` (descarga de datos y lectura de las casas cifradas), `datos_actualizados`, `casa_conectada`, `casa_eliminada`, `cuenta_eliminada` |
| Ataques | `acceso_denegado`, `origen_invalido` (CSRF), `limites_rechazado`, `honeypot_ruta`, `honeypot_credencial` |

Cada línea lleva `timestamp`, `app`, `event`, `level` (info, aviso, alerta o crítico), `user_id`, `email`,
`srcip` y `detail`.

## Envío a Wazuh

- `docs/wazuh/ossec-agent.conf`: el bloque `<localfile>` que va en el agente de Wazuh del servidor.
- `docs/wazuh/lacasa_rules.xml`: reglas 100100 a 100141 para el manager.

| Regla | Nivel | Dispara con |
| --- | --- | --- |
| 100111 | 5 | Contraseña o código incorrecto |
| 100112 | 10 | 5 fallos en 60 s desde la misma IP (fuerza bruta, MITRE T1110) |
| 100113 | 10 | Bloqueo por intentos |
| 100120 | 10 | Cambio de rol (MITRE T1098) |
| 100121 | 8 | Acceso denegado a un recurso ajeno |
| 100122 | 8 | Petición CSRF rechazada |
| 100130 | 3 | Acceso o cambio de datos personales |
| 100140 | 12 | Visita a una ruta trampa (escaneo, MITRE T1595) |
| 100141 | 15 | Uso de la credencial señuelo (filtración, MITRE T1552) |

**Estado:** las reglas y la configuración están listas, pero Wazuh no está instalado, porque necesita un
servidor Linux aparte (deuda T4). Mientras tanto funciona el esquema equivalente: la vista Seguridad del
administrador muestra los eventos y cuenta las alertas, las trampas activadas, los bloqueos y los fallos
de acceso. Además, `/api/salud` permite que Nagios vigile la disponibilidad.

## Evidencia

`docs/evidencias/B7-monitoreo/` tiene la captura de la vista Seguridad del 30 de noviembre de 2026 y el
extracto de `seguridad.jsonl` de una prueba con ataques simulados contra el servidor local:

| Ataque simulado | Respuesta de LaCASA | Evento registrado |
| --- | --- | --- |
| 6 contraseñas incorrectas seguidas | 401 × 5, luego 429 | `inicio_fallido` × 5, `bloqueo_por_intentos`, `intento_bloqueado` |
| GET `/admin`, `/.env`, `/wp-login.php` | 404 | `honeypot_ruta` (alerta) × 3 |
| Uso de la credencial señuelo de `.env.example` | 401 | `honeypot_credencial` (crítico) |
| Registro desde `https://sitio-malicioso.example` | 403 | `origen_invalido` (alerta) |
