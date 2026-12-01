# Security by Design: modelo de amenazas STRIDE — LaCASA

Ítem B1 de la lista de chequeo.

## Diagrama de flujo de datos (DFD)

![Diagrama de flujo de datos de LaCASA](dfd.png)

Versión en texto (Mermaid), que GitHub dibuja solo:

```mermaid
flowchart LR
  U([Usuario<br/>navegador]) -- "HTTPS: correo, contraseña,<br/>código TOTP, cuentas de casas" --> P
  A([Atacante /<br/>escáner]) -. "peticiones maliciosas" .-> P
  subgraph Límite de confianza: servidor LaCASA
    P[[Proxy<br/>src/proxy.ts<br/>CSP · cabeceras · trampas]] --> R[[Rutas API<br/>src/app/api<br/>CSRF · sesión · RBAC/ABAC]]
    R --> S[(SQLite<br/>data/lacasa.db)]
    R --> L[(Registro<br/>data/logs/seguridad.jsonl)]
    K[/.env.local<br/>llaves AES-256/] --> R
  end
  L -. "agente Wazuh" .-> W([Wazuh / SOC])
  ADM([Administrador]) -- "pnpm admin · respaldo · claves" --> S
```

Los límites de confianza son el borde entre el navegador y el servidor (todo lo que llega es no confiable)
y el borde entre el servidor y sus archivos de llaves y datos (solo el proceso de LaCASA y el administrador
los leen).

## Activos y matriz CIA

Escala: A = alta, M = media, B = baja.

| Activo | Dónde está | C | I | D | Por qué |
| --- | --- | --- | --- | --- | --- |
| Credenciales de casas de apuestas | `casas`, cifradas | A | A | M | Con ellas alguien puede apostar o retirar dinero del usuario |
| Contraseñas de LaCASA | `usuarios.clave_hash` (Argon2id) | A | A | M | Abren la cuenta y suelen reutilizarse en otros sitios |
| Secreto del segundo factor | `usuarios.totp_secreto`, cifrado | A | A | M | Permite generar los códigos del usuario |
| Llaves de cifrado | `.env.local` | A | A | A | Sin ellas no se puede leer nada; si se filtran, se lee todo |
| Sesiones | `sesiones` (solo sha256 del token) | A | A | M | Un token robado equivale a la cuenta |
| Datos personales (nombre, correo) | `usuarios` | M | M | M | Ley 1581 de 2012 |
| Límites de juego responsable | `limites` | B | A | M | Si se alteran, se pierde la protección del usuario |
| Registro de seguridad | `eventos` y `seguridad.jsonl` | M | A | A | Es la prueba de lo que pasó en un incidente |

## Amenazas STRIDE y controles

| ID | STRIDE | Amenaza | Activo | P | I | Riesgo | Control implementado | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T1 | **S**uplantación | Fuerza bruta o relleno de credenciales contra el inicio de sesión | Contraseñas | A | A | **Alto** | Argon2id, bloqueo tras 5 fallos en 60 s, segundo factor TOTP, hash señuelo para no revelar qué correos existen | Bajo |
| T2 | **S**uplantación | Robo del token de sesión | Sesiones | M | A | **Alto** | Cookie HttpOnly y SameSite=Lax, token de 256 bits, la base guarda solo su sha256, expira en 8 h | Bajo |
| T3 | **T**ampering (manipulación) | Petición forjada desde otro sitio (CSRF) | Límites, casas, cuenta | M | A | **Alto** | `rejectForeignOrigin` en las 10 rutas que cambian datos, SameSite=Lax | Bajo |
| T4 | **T**ampering | Copiar un dato cifrado a otra fila o alterarlo | Credenciales de casas | B | A | Medio | AES-256-GCM con aad atado a fila y campo: el descifrado falla | Bajo |
| T5 | **T**ampering | Inyección SQL | Base completa | M | A | **Alto** | Consultas parametrizadas en todo `src/lib/server`, validación de entradas, pruebas en `tests/sql-injection.test.ts` | Bajo |
| T6 | **R**epudio | Un usuario niega haber cambiado sus límites o borrado su cuenta | Límites, cuenta | M | M | Medio | Registro de seguridad con fecha, IP y antes/después, conservado aunque se borre la cuenta | Bajo |
| T7 | **I**nformation disclosure (divulgación) | Robo de la base de datos | Credenciales, secretos | M | A | **Alto** | Cifrado en reposo; las llaves viven fuera de la base y del repositorio | Medio: si se roban la base y `.env.local` juntos |
| T8 | **I**nformation disclosure | XSS que lea datos de la página | Datos personales | M | A | **Alto** | React escapa la salida, CSP con nonce y `strict-dynamic`, validación del nombre | Bajo |
| T9 | **I**nformation disclosure | Secretos en el repositorio | Llaves | M | A | **Alto** | `.env.local` en `.gitignore`, `.env.example` sin secretos reales, credencial señuelo vigilada | Bajo |
| T10 | **I**nformation disclosure | Datos en tránsito sin cifrar | Todo | M | A | **Alto** | TLS (`pnpm dev:https` con certificado propio; Let's Encrypt al publicar), HSTS en producción | Bajo |
| T11 | **D**enegación de servicio | Expresión regular con retroceso (ReDoS) | Disponibilidad | M | M | Medio | Validaciones reescritas sin cuantificadores anidados (defecto D8), regla SAST activa | Bajo |
| T12 | **D**enegación de servicio | Pérdida o daño de la base | Todo | B | A | Medio | `pnpm respaldo` con verificación de integridad, base en WAL | Medio: el respaldo no está programado (deuda T5) |
| T13 | **E**levation of privilege (elevación) | Un usuario lee las casas de otro | Credenciales | M | A | **Alto** | ABAC: solo el dueño, ni el administrador. Lo ajeno responde 404 y queda registrado | Bajo |
| T14 | **E**levation of privilege | Un usuario se vuelve administrador | Registro de seguridad | B | A | Medio | El rol solo cambia con `pnpm admin`, con acceso al servidor; queda registrado `cambio_de_rol` | Bajo |
| T15 | Supply chain (todas) | Dependencia comprometida o con vulnerabilidad | Todo | M | A | **Alto** | `pnpm audit` en CI, versiones fijadas en el lockfile, scripts de instalación bloqueados (`allowBuilds`) | Medio |

## Matriz de riesgos (probabilidad × impacto)

| Probabilidad \ Impacto | Bajo | Medio | Alto |
| --- | --- | --- | --- |
| **Alta** | | | T1 |
| **Media** | | T6, T11 | T2, T3, T5, T7, T8, T9, T10, T13, T15 |
| **Baja** | | | T4, T12, T14 |

Regla: el riesgo es **alto** si la probabilidad es media o alta y el impacto es alto. Todo riesgo alto
tiene al menos un control implementado y probado, y su riesgo residual queda en bajo o medio.
