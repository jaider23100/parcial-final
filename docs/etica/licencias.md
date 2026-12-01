# Licenciamiento — LaCASA

Ítem C1 de la lista de chequeo.

## Licencia del proyecto: MIT

Archivo `LICENSE` en la raíz, y `"license": "MIT"` en `package.json`.

**Por qué MIT:**

1. Es compatible con todas las licencias de las dependencias que se distribuyen con la aplicación (ver
   el análisis abajo).
2. Es un proyecto académico: una licencia permisiva deja que otros estudiantes lo estudien, lo reusen y lo
   mejoren, con la única condición de conservar el aviso de autoría.
3. Se descartó GPL-3.0 porque obligaría a cualquiera que modifique y distribuya LaCASA a publicar su código
   bajo GPL, algo que el equipo no necesita exigir. Se descartó Apache-2.0 porque su ventaja principal (la
   cesión explícita de patentes) no aplica: el equipo no tiene patentes.

## Inventario de dependencias

Generado con `pnpm licenses list`. Los archivos completos, con versión y autor de cada paquete, están en
`docs/evidencias/C1-licencias/`.

### Producción (van dentro de la aplicación): 46 paquetes

| Licencia | Cantidad | Paquetes principales |
| --- | --- | --- |
| MIT | 33 | next, react, react-dom, @node-rs/argon2, qrcode, server-only, styled-jsx, postcss, nanoid |
| ISC | 8 | picocolors, cliui, yargs-parser, y18n |
| Apache-2.0 | 2 | @swc/helpers, baseline-browser-mapping |
| BSD-3-Clause | 1 | source-map-js |
| 0BSD | 1 | tslib |
| CC-BY-4.0 | 1 | caniuse-lite (datos de compatibilidad de navegadores) |

### Desarrollo (solo herramientas; no se distribuyen): 359 paquetes

| Licencia | Cantidad | Notas |
| --- | --- | --- |
| MIT | 308 | eslint, vitest, la mayoría |
| Apache-2.0 | 19 | typescript, entre otros |
| ISC | 13 | |
| BSD-2-Clause / BSD-3-Clause | 9 | |
| MPL-2.0 | 3 | axe-core, lightningcss |
| LGPL-3.0-only | 2 | eslint-plugin-sonarjs, @sonarsource/analyzer-commons-configurations |
| BlueOak-1.0.0 | 2 | minimatch |
| Python-2.0 | 1 | argparse |
| CC0-1.0 | 1 | language-subtag-registry |

## Análisis de compatibilidad

| Licencia | Tipo | ¿Compatible con un proyecto MIT? | Condición |
| --- | --- | --- | --- |
| MIT, ISC, BSD, 0BSD | Permisiva | Sí | Conservar el aviso de copyright, que va dentro de cada paquete |
| Apache-2.0 | Permisiva con cláusula de patentes | Sí | Conservar el aviso y el archivo NOTICE si existe |
| CC-BY-4.0 (caniuse-lite) | Atribución, para datos | Sí | Atribuir a caniuse.com; el aviso va en el paquete |
| MPL-2.0 | Copyleft débil, por archivo | Sí | Solo se usa en desarrollo. Si se modificaran sus archivos y se distribuyeran, esos archivos seguirían bajo MPL |
| LGPL-3.0 (eslint-plugin-sonarjs) | Copyleft débil | Sí | Es una herramienta de análisis que corre en el equipo del desarrollador y en CI. No se enlaza ni se distribuye con LaCASA, así que no impone condiciones al código del proyecto |
| GPL (cualquier versión) | Copyleft fuerte | No habría compatibilidad | **No hay ninguna dependencia GPL** |

**Conclusión:** no hay conflictos. Todo lo que se distribuye es permisivo, y lo copyleft (LGPL, MPL) solo
se usa en herramientas de desarrollo. Antes de agregar una dependencia, se revisa su licencia con
`pnpm licenses list`, y se rechaza toda GPL o AGPL en producción.
