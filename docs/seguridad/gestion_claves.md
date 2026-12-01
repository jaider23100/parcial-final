# Criptografía y política de gestión de claves — LaCASA

Ítem B4 de la lista de chequeo.

## 1. Cifrado en tránsito (TLS)

- **Desarrollo:** `pnpm certificado` crea un certificado TLS propio (curva P-256, 365 días, válido solo
  para `localhost` y `127.0.0.1`) en `certificates/`, carpeta que no sube al repositorio. `pnpm dev:https`
  sirve LaCASA en https://localhost:3443. El certificado no se instala en el almacén de confianza del
  sistema, así que el navegador muestra una advertencia la primera vez.
- **Producción:** detrás de un proxy inverso (Nginx o Caddy) con un certificado de Let's Encrypt.
  `src/proxy.ts` envía HSTS (`max-age=63072000; includeSubDomains; preload`) solo en producción.

## 2. Cifrado en reposo

| Dato | Algoritmo | Detalle |
| --- | --- | --- |
| Contraseñas de LaCASA | Argon2id (hash, no cifrado) | 19 MiB de memoria, 2 pasadas. Parámetros recomendados por OWASP |
| Usuario y contraseña de cada casa | AES-256-GCM | IV aleatorio de 12 bytes por dato. aad = `casa:<id>:usuario` o `casa:<id>:clave` |
| Secreto del segundo factor | AES-256-GCM | aad = `usuario:<id>:totp` |
| Token de sesión | SHA-256 | La base guarda solo el resumen; el token completo vive en la cookie del usuario |

Formato de un dato cifrado: `versión.iv.etiqueta.cifrado`, todo en base64url. La versión dice con qué llave
se cifró. Código: `src/lib/security/crypto.ts`.

## 3. Política de gestión de claves

| Etapa | Regla |
| --- | --- |
| Generación | `pnpm claves` genera 32 bytes con `crypto.randomBytes` (generador criptográfico del sistema operativo) |
| Almacenamiento | Solo en `.env.local`, con permisos 600, fuera del repositorio (`.gitignore`). Nunca en el código, en los registros ni en la base |
| Distribución | No se envían por correo ni por chat. Cada ambiente genera las suyas. En producción se cargan como variables de entorno del servicio o desde un gestor de secretos (Vault, o el de la nube que se use) |
| Uso | Una sola llave activa (`LACASA_DATA_KEY_ACTIVE`) cifra lo nuevo; las anteriores solo descifran |
| Rotación | Cada 12 meses, o de inmediato si se sospecha una filtración. `pnpm claves --rotar` crea la llave siguiente (v1 → v2 → …) y vuelve a cifrar todas las filas en una transacción. Verificado: v1 → v2 re-cifró 2 filas |
| Respaldo | Una copia de `.env.local` se guarda en un lugar distinto al respaldo de la base. Un respaldo sin sus llaves no sirve |
| Retiro | Una llave vieja se borra de `LACASA_DATA_KEYS` solo cuando ningún dato la usa (`keyVersion` en la vista Casas) |
| Compromiso | Rotar, revocar las sesiones, revisar el registro de seguridad y notificar a los titulares según la Ley 1581 |

## 4. Llaves de prueba del pipeline

El pipeline de CI usa una llave de ceros solo para que el build arranque. No cifra datos reales y está
escrita a la vista en `.gitlab-ci.yml` a propósito, para que nadie la confunda con una llave real.
