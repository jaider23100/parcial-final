# Registro de defectos

Defectos encontrados durante el desarrollo de LaCASA, con cómo se detectaron y cómo se corrigieron.
`pnpm metricas` cuenta las filas de esta tabla para calcular la densidad de defectos (defectos/KLOC).

  ID   Defecto   Severidad   Cómo se detectó   Corrección   Commit  
  ---   ---   ---   ---   ---   ---  
  D1   La base de datos se creaba fuera del proyecto si el servidor se iniciaba desde otra carpeta, porque la ruta dependía de `process.cwd()`   Media   Revisión manual de archivos tras una prueba   `scripts/dev.mjs` fija la carpeta del proyecto antes de iniciar   bcb360d  
  D2   `.env.example` quedaba ignorado por la regla `.env*` del `.gitignore`, y el repositorio no tenía la plantilla de variables   Baja   Revisión de `git status`   Excepción `!.env.example` en `.gitignore`   bcb360d  
  D3   El proxy importaba un módulo marcado `server-only` y la compilación fallaba   Alta   Error de compilación de Next.js   La lista de rutas trampa pasó a `src/lib/security/traps.ts`, sin dependencias del servidor   d9be868  
  D4   El botón «Cambiar celular» del segundo factor mostraba «Inactivo» mientras se preparaba el código QR   Baja   Prueba manual en el navegador   El estado activo se calcula una sola vez y el botón llama directo a la preparación   68c6126  
  D5   La vista Casas usaba un emoji en vez del sistema de iconos, y se veía distinto en cada sistema operativo   Baja   Revisión visual   Ícono `IconShield` del sistema propio   68c6126  
  D6   `pnpm audit` reportaba vulnerabilidades en Next.js y en 9 dependencias indirectas   Alta   Análisis de dependencias (SCA) con `pnpm audit`   Next.js 16.4.6 y `overrides` en `pnpm-workspace.yaml`   215df6e  
  D7   La validación del nombre aceptaba `admin'--`, una secuencia de comentario SQL   Media   Pruebas negativas (`tests/validation.test.ts`)   Regla de palabras unidas por un solo separador   17813fe  
  D8   Las expresiones regulares del correo y del separador de miles tenían retroceso super-lineal: un texto largo y mal formado podía bloquear el servidor (ReDoS)   Media   SAST, reglas `sonarjs/super-linear-regex` y `security/detect-unsafe-regex`   Revisión por partes sin cuantificadores anidados   231bc29  
  D9   El llavero de cifrado era un objeto indexado por el id que viene en el dato cifrado: un id alterado como `constructor` daba un error no controlado en vez de «no existe la llave»   Baja   SAST, regla `security/detect-object-injection`   El llavero pasó a ser un `Map`; prueba nueva en `tests/crypto.test.ts`   231bc29  
  D10   `pnpm admin` registraba el cambio de rol solo en la base y no en `seguridad.jsonl`, así que la regla de Wazuh de cambio de privilegios nunca dispararía   Media   Revisión del registro al documentar el monitoreo (B7)   `scripts/admin.mjs` escribe también la línea JSON   feature/documentacion  
