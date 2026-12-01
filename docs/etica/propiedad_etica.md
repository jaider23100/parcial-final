# Propiedad intelectual y ética — LaCASA

Ítem C2 de la lista de chequeo.

## Titularidad

El código de LaCASA es obra del equipo: Jaider Villamizar, Kevin Yaruro y Ober Vargas. Se publica bajo la licencia MIT
(`LICENSE`): el equipo conserva la autoría y permite que otros usen, modifiquen y distribuyan el código
siempre que conserven el aviso. Según la Ley 23 de 1982 y la Decisión Andina 351 de 1993, el software
está protegido como obra literaria. Los derechos morales (paternidad e integridad) son de los autores y
no se pueden ceder.

## Atribuciones

- Dependencias de código abierto: listadas con su licencia en `docs/etica/licencias.md`.
- Tipografías Archivo y Martian Mono: Google Fonts, SIL Open Font License 1.1.
- Algoritmos: TOTP según el RFC 6238 y HOTP según el RFC 4226 (IETF). Las pruebas usan los vectores
  oficiales del RFC.
- Referencias de seguridad: OWASP Top 10:2025, ISO/IEC 25010 y la Ley 1581 de 2012.
- Las casas de apuestas se nombran solo para identificar dónde tiene cuenta el usuario. Sus marcas
  pertenecen a cada empresa y LaCASA no tiene relación con ellas.

## Uso declarado de inteligencia artificial

El equipo usó un asistente de IA (Claude, de Anthropic) como herramienta de apoyo para escribir código,
pruebas y documentación. El equipo revisó todo lo generado, lo ejecutó y lo verificó con las mismas
herramientas que el resto del proyecto: pruebas, SAST, SCA y pruebas manuales contra el servidor. El
asistente no reemplaza la comprensión: cada integrante debe poder explicar y sustentar cualquier parte del
código y de esta documentación. Los defectos que se encontraron en el código generado se registraron
igual que los demás (`docs/calidad/defectos.md`).

## Declaración de ética en el desarrollo seguro

El equipo se compromete a:

1. **No prometer ganancias.** LaCASA enseña a leer probabilidades. Nunca dice que se va a ganar, porque la
   ventaja de la casa existe.
2. **Proteger a quien juega.** Los límites de juego responsable no se pueden subir el mismo día, se ofrece
   pausar la cuenta y se informa dónde buscar ayuda. El servicio es solo para mayores de 18 años.
3. **Tratar los datos con el mínimo necesario.** Solo se piden los datos que el servicio necesita, se
   cifran los sensibles y el usuario puede consultarlos, corregirlos y borrarlos.
4. **No guardar lo que no se necesita ver.** Las contraseñas se guardan solo como hash, y la contraseña de
   una casa nunca vuelve a mostrarse, ni siquiera a su dueño.
5. **Usar los honeypots solo para defenderse.** Las rutas y la credencial trampa detectan a quien ataca. No
   se usan para engañar ni para recolectar datos de usuarios legítimos.
6. **Reportar con honestidad.** Los estados de la lista de chequeo reflejan lo que existe en el
   repositorio. Lo que falta se declara como pendiente o como deuda técnica.
7. **Divulgar con responsabilidad.** Si se encuentra una vulnerabilidad en una dependencia, se avisa a sus
   mantenedores por el canal privado del proyecto antes de hacerla pública.
