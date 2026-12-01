# Autenticación y control de acceso — LaCASA

Ítem B3 de la lista de chequeo.

| Requisito | Implementación | Archivo |
| --- | --- | --- |
| Hash adaptativo de contraseñas | Argon2id, 19 MiB y 2 pasadas. Un hash señuelo iguala el tiempo de respuesta cuando el correo no existe | `src/lib/server/passwords.ts` |
| RBAC con mínimo 2 roles | `usuario` y `admin`. Solo `admin`, con el segundo factor verificado, lee `/api/seguridad/eventos` | `src/lib/security/policy.ts`, `src/app/api/seguridad/eventos/route.ts` |
| ABAC | Cada cuenta de casa la usa solo su dueño, ni siquiera el administrador | `src/lib/security/policy.ts`, `src/app/api/casas/[id]/route.ts` |
| Sesión con expiración | Token aleatorio de 256 bits en una cookie HttpOnly y SameSite=Lax. Vence a las 8 horas. La base guarda solo su sha256 | `src/lib/server/session.ts` |
| Segundo factor | TOTP (RFC 6238) con código QR. Acepta un paso de tolerancia y no deja repetir un código usado | `src/lib/security/totp.ts`, `src/app/api/mfa/route.ts` |
| Límite de intentos | 5 fallos en 60 segundos bloquean 5 minutos (respuesta 429) | `src/lib/security/policy.ts`, `src/app/api/auth/entrar/route.ts` |

## Pruebas de acceso denegado

- `tests/policy.test.ts`: el usuario normal no ve el registro de seguridad, y el administrador no usa las
  casas de otro.
- Verificación manual contra el servidor:

| Prueba | Respuesta esperada | Obtenida |
| --- | --- | --- |
| `GET /api/seguridad/eventos` como usuario normal | 403 | 403 |
| `GET /api/casas` sin el segundo factor | 403 | 403 |
| `DELETE /api/casas/<id de otro usuario>` | 404 y evento `acceso_denegado` | 404 |
| `GET /app` sin sesión | Redirección a `/entrar` | Redirección |
| Sexto intento fallido en 60 s | 429 | 429 |
