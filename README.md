# LaCASA

La casa siempre gana. Ponte de su lado. LaCASA compara la probabilidad de cada
resultado con lo que paga cada casa de apuestas, y enseña a leer esos números.
No promete ganar.

## Arrancarla

Necesitas [Node.js](https://nodejs.org) 22.13 o superior y pnpm (`npm install -g pnpm`).

```bash
pnpm install
pnpm claves
pnpm dev
```

Abre http://localhost:3000, crea una cuenta y entra.

- `pnpm claves` crea `.env.local` con las llaves de cifrado. **No lo subas a ningún
  lado**: sin ese archivo los datos cifrados no se pueden leer.
- Para ver el registro de seguridad, vuélvete administrador:
  `pnpm admin tu@correo.com` y recarga la página.

## Comandos

| Comando | Qué hace |
| --- | --- |
| `pnpm dev` | Servidor de desarrollo en el puerto 3000 |
| `pnpm certificado` | Crea un certificado TLS propio en `certificates/` (no toca el sistema) |
| `pnpm dev:https` | Servidor con HTTPS en https://localhost:3443 (primero `pnpm certificado` y cerrar `pnpm dev`) |
| `pnpm check` | Tipos, SAST con quality gate, pruebas con cobertura y auditoría de dependencias |
| `pnpm test` | Solo las pruebas automáticas |
| `pnpm test:cobertura` | Pruebas con cobertura (`coverage/`) |
| `pnpm sast [--reporte nombre]` | Análisis estático con SonarJS y eslint-plugin-security |
| `pnpm metricas` | Complejidad, KLOC, cobertura, densidad de defectos y deuda técnica |
| `pnpm admin <correo> [--quitar]` | Da o quita el rol de administrador |
| `pnpm respaldo` | Copia la base a `data/respaldos/` y verifica que se pueda restaurar |
| `pnpm claves --rotar` | Crea una llave de cifrado nueva y vuelve a cifrar los datos |

## Seguridad, en corto

- Contraseñas guardadas como hash Argon2id; bloqueo tras 5 fallos en 60 segundos.
- Segundo factor con app autenticadora (TOTP, RFC 6238).
- Cuentas de casas cifradas con AES-256-GCM; solo las ve su dueño, con el segundo
  factor verificado.
- Cabeceras de seguridad (CSP con nonce, X-Frame-Options, HSTS en producción) y
  protección contra CSRF.
- Registro de seguridad en `data/logs/seguridad.jsonl`, listo para Wazuh, y
  `/api/salud` para Nagios.
- Rutas y credencial trampa (honeypots) que alertan a quien escanea el sitio.
- Política de datos en `/privacidad`, autorización al registrarse, y consulta, corrección y eliminación de
  los datos desde Ajustes (Ley 1581 de 2012).

La documentación de calidad y seguridad, con un mapa de la lista de chequeo, está en
[docs/README.md](docs/README.md). Licencia: MIT (`LICENSE`).
