# Validación y saneamiento de entradas — LaCASA

Ítem B5 de la lista de chequeo.

| Control | Implementación | Archivo |
| --- | --- | --- |
| Consultas parametrizadas | Todo acceso a SQLite usa `prepare(...)` con parámetros `?`. Ninguna consulta se arma pegando texto del usuario | `src/lib/server/*.ts`, `src/app/api/limites/route.ts` |
| Validación de entradas | Listas de valores permitidos: el nombre solo admite letras y separadores simples, el correo se revisa por partes, las casas salen de una lista cerrada, los límites deben ser enteros en rango, los ids de ruta solo enteros positivos. Rechaza caracteres de control | `src/lib/security/validation.ts` |
| Tipos | Cada campo del cuerpo JSON se comprueba con `typeof` antes de usarlo. Un cuerpo que no es JSON se trata como vacío, sin lanzar errores | `src/lib/server/http.ts` (`readJson`) |
| Codificación de salida | React escapa todo texto que se pinta. No se usa `dangerouslySetInnerHTML` con datos del usuario. La CSP con nonce bloquea scripts inyectados | `src/components/**`, `src/proxy.ts` |
| Tamaños máximos | Nombre 80, correo 254, usuario de casa 120, contraseña 128 (LaCASA) o 200 (casa) | `src/lib/security/validation.ts`, `src/lib/security/policy.ts` |
| ReDoS | Las expresiones regulares no tienen cuantificadores anidados. Hay pruebas que miden el tiempo con entradas largas y mal formadas | `tests/validation.test.ts` |

## Pruebas negativas

- `tests/validation.test.ts`: XSS (`<script>`, `onerror`, `<svg onload>`), inyección SQL (`' OR '1'='1`,
  `admin'--`, `; DROP TABLE`), caracteres de control, inyección de cabeceras (`\r\n`), rangos, números no
  enteros, `NaN` e `Infinity`, ids con texto o con `../`.
- `tests/sql-injection.test.ts`: usa el mismo patrón de consulta sobre una base en memoria y comprueba que
  la inyección no devuelve filas, no borra tablas y se guarda tal cual, como dato.
- Contra el servidor: `PATCH /api/cuenta` con el nombre `<script>alert(1)</script>` responde 400.

Las pruebas negativas encontraron un defecto real: el nombre aceptaba `admin'--` (D7, corregido).

## Archivos subidos

**No aplica.** LaCASA no tiene ninguna función para subir archivos: no hay avatares, adjuntos ni
importaciones, y no existe ninguna ruta que reciba `multipart/form-data`. El servidor solo acepta JSON
(`readJson`).

Según las reglas de la lista de chequeo, el estado N/A requiere la aprobación escrita del docente antes de
la entrega: **hay que pedirla**. Si en el futuro se agrega la subida de archivos, el control será este:
revisar el tipo por los primeros bytes del archivo (no por la extensión), un tamaño máximo de 2 MB, un
nombre aleatorio al guardarlo, guardarlo fuera de la carpeta pública y analizarlo con ClamAV.
