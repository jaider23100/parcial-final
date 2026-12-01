# DAST con OWASP ZAP — procedimiento

Ítem B6 de la lista de chequeo. **Estado: pendiente de ejecutar.** Hay que instalar OWASP ZAP en el
equipo (requiere Java 17 o superior, que ya está instalado) y correr el escaneo contra la aplicación en
ejecución. Los reportes se guardan en `docs/evidencias/B6-dast/`.

## 1. Preparar

1. Descargar ZAP desde la página oficial: https://www.zaproxy.org/download/
2. Iniciar LaCASA: `pnpm dev` (http://localhost:3000) o `pnpm dev:https` (https://localhost:3443).
3. Crear una cuenta de prueba y activarle el segundo factor, para que el escaneo también llegue a las
   rutas con sesión.

## 2. Escaneo inicial

1. En ZAP: **Automated Scan**, URL `http://localhost:3000`, con el spider tradicional y el spider AJAX
   (la aplicación usa JavaScript).
2. Para cubrir las rutas con sesión: **Manual Explore** con el navegador de ZAP, entrar con la cuenta de
   prueba y recorrer Ajustes, Casas y Seguridad. Luego hacer **Active Scan** sobre `http://localhost:3000`.
3. **Report → Generate Report**, plantilla «Traditional HTML» y otra en Markdown:
   `docs/evidencias/B6-dast/zap-inicial.html`.

Por línea de comandos, con Docker:

```bash
docker run --rm -v "$PWD/docs/evidencias/B6-dast:/zap/wrk" -t ghcr.io/zaproxy/zaproxy:stable \
  zap-baseline.py -t http://host.docker.internal:3000 -r zap-inicial.html
```

## 3. Clasificar y corregir

Por cada alerta, anotar en la tabla de abajo su riesgo según ZAP, si es real o falso positivo, y la
acción. Lo que haya que corregir se registra también en `docs/calidad/defectos.md`.

Qué esperar: el escaneo pasivo revisa las cabeceras, que `src/proxy.ts` ya envía (CSP, X-Frame-Options,
nosniff, Referrer-Policy, Permissions-Policy, COOP). Es probable que ZAP avise por `style-src
'unsafe-inline'`: la interfaz usa atributos `style`, que un nonce no cubre. Es un riesgo conocido y menor,
porque los scripts sí están restringidos por nonce. También avisará por la ausencia de HSTS en HTTP local,
que es esperado: HSTS solo se activa en producción.

| Alerta | Riesgo ZAP | Clasificación | Acción | Estado |
| --- | --- | --- | --- | --- |
| (llenar con el reporte) | | | | |

## 4. Escaneo final

Repetir el paso 2 después de corregir y guardar `docs/evidencias/B6-dast/zap-final.html`. Comparar la
cantidad de alertas por nivel de riesgo, antes y después, en el informe.
