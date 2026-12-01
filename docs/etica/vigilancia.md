# Informe de vigilancia tecnológica — LaCASA

Ítem C3 de la lista de chequeo. Fecha de corte: 30 de noviembre de 2026.

## 1. Objetivo y método

Identificar las tendencias tecnológicas, regulatorias y de mercado que afectan a LaCASA, una aplicación de
análisis de apuestas deportivas con énfasis en seguridad y juego responsable. Se siguió el ciclo de
vigilancia: (1) definir las necesidades de información, (2) buscar en patentes (Google Patents),
repositorios de código (GitHub), publicaciones académicas (arXiv) e informes del sector, (3) analizar y
(4) decidir qué implica para el proyecto.

Necesidades de información:

- ¿Qué se está protegiendo con patentes en la detección de juego problemático y en el análisis de cuotas?
- ¿Hacia dónde va la autenticación web?
- ¿Cuáles son los riesgos de seguridad web que más pesan hoy?
- ¿Cómo evoluciona el mercado colombiano de apuestas en línea?

## 2. Hallazgos

### 2.1 Patentes: detección de juego problemático

- **US11893854B2, «Detection of possible problem gambling behaviour».** Familia publicada también como
  US20220028213, del solicitante Mindway AI ApS. Protege un método implementado por computador que detecta
  posible comportamiento de juego problemático con un modelo de clasificación entrenado con aprendizaje
  automático, que puede correr en tiempo real. Sus antecedentes señalan que los límites de dinero fijados
  por los operadores son una medida demasiado simple del riesgo.
- **US10235833B2.** Sistema para automatizar la detección del juego problemático y limitar el
  funcionamiento de máquinas y dispositivos de juego.

**Tendencia:** el juego responsable pasa de reglas fijas (límites) a modelos que detectan cambios de
conducta. **Implicación para LaCASA:** sus límites con espera de 24 h son una regla fija, del tipo que la
patente considera insuficiente. Una mejora natural es detectar señales como subir la frecuencia de
apuestas, apostar de madrugada o intentar subir límites repetidamente (LaCASA ya registra
`limites_rechazado`). Implementar un clasificador propio exige revisar antes que no infrinja las
reivindicaciones de estas patentes. Las patentes son territoriales: estas son de Estados Unidos, y hay que
consultar en la Superintendencia de Industria y Comercio si tienen equivalentes vigentes en Colombia.

### 2.2 Publicaciones académicas: detectar cuotas mal puestas

- **Ramesh, S. (2019). *Beating the House: Identifying Inefficiencies in Sports Betting Markets*
  (arXiv:1910.08858).** Construye un modelo no paramétrico de probabilidad de victoria que toma el consenso
  de hasta 16 casas como mejor estimación y detecta apuestas con precio equivocado. Reporta rendimientos
  superiores al mercado en NFL, NBA, NCAAF, NCAAB y WNBA.

**Implicación:** respalda la idea central de LaCASA, comparar la probabilidad estimada con la cuota y buscar
la ventaja, y muestra que usar el consenso de varias casas es mejor que una sola fuente. Refuerza también
la advertencia de la propia aplicación: las casas limitan a quien gana seguido.

### 2.3 Repositorios: autenticación sin contraseña (passkeys)

- **SimpleWebAuthn** (https://github.com/MasterKale/SimpleWebAuthn), licencia MIT. Librerías en TypeScript
  para servidor (`@simplewebauthn/server`) y navegador (`@simplewebauthn/browser`) que implementan
  WebAuthn, el estándar de las passkeys. Microsoft la recomienda en su guía para desarrolladores como
  opción en TypeScript.

**Tendencia:** las passkeys reemplazan a la contraseña más el código TOTP con una credencial que no se
puede robar con phishing. **Implicación:** LaCASA usa TOTP, que sí se puede robar con un sitio falso que
pida el código en tiempo real. Agregar passkeys con SimpleWebAuthn es viable: tiene licencia MIT
compatible y el mismo lenguaje. Es la mejora de seguridad de mayor impacto para la siguiente versión.

### 2.4 Informes del sector: riesgos de seguridad web

- **OWASP Top 10:2025.** Control de acceso roto sigue en primer lugar, la configuración insegura sube al
  segundo, y aparecen dos categorías nuevas: fallas en la cadena de suministro de software (A03) y manejo
  incorrecto de condiciones excepcionales (A10). La inyección baja al quinto puesto.
- **Verizon, *Data Breach Investigations Report* 2025.** Analizó más de 22.000 incidentes, 12.195 de ellos
  brechas confirmadas. El abuso de credenciales (22 %) y la explotación de vulnerabilidades (20 %) son las
  principales vías de entrada.

**Implicación:** las dos amenazas principales coinciden con las prioridades de LaCASA. Contra el abuso de
credenciales están Argon2id, el bloqueo por intentos y el segundo factor. Contra la explotación de
vulnerabilidades, `pnpm audit` y el SAST en el pipeline. La categoría nueva de cadena de suministro valida
bloquear los scripts de instalación de dependencias (`allowBuilds`).

### 2.5 Mercado colombiano

- Según Coljuegos, citado por la prensa especializada, las apuestas en línea ya concentran cerca del 47 %
  del recaudo de juegos de azar del país. En 2026 hay alrededor de 15 operadores en línea autorizados.
- Según un análisis de Corficolombiana, citado por *El Espectador* y *La República*, los juegos de azar
  superan el 2 % del PIB, y las apuestas en línea son el segmento que más empujó el crecimiento entre 2019
  y 2024.
- El Gobierno ha propuesto gravar los depósitos de los apostadores.

**Implicación:** el mercado crece, y con él el riesgo de juego problemático y la presión regulatoria. Una
herramienta que enseña a leer probabilidades y protege con límites tiene espacio. Pero, por depender de
cuentas en casas reguladas, debe seguir de cerca a Coljuegos. Las cifras vienen de notas de prensa y deben
confirmarse en los informes oficiales de Coljuegos.

## 3. Herramientas alternativas

| Necesidad | En LaCASA | Alternativa | Por qué se mantiene la actual |
| --- | --- | --- | --- |
| SAST | eslint-plugin-sonarjs | Servidor SonarQube, Semgrep | Mismas reglas de SonarQube sin montar un servidor; corre en el pipeline |
| DAST | OWASP ZAP | Burp Suite Professional | ZAP es libre y suficiente para el alcance |
| SIEM | Formato listo para Wazuh | Elastic Stack (ELK), Graylog | Wazuh ya trae reglas de cumplimiento (PCI, GDPR) y MITRE ATT&CK |
| Segundo factor | TOTP propio (RFC 6238) | Passkeys (WebAuthn) | Ver 2.3: es la siguiente mejora |
| Base de datos | SQLite (`node:sqlite`) | PostgreSQL | Sin servidor aparte; para más usuarios simultáneos convendría PostgreSQL |
| Secretos | `.env.local` | HashiCorp Vault, gestores de la nube | Vault vale la pena al publicar con varios servidores |

## 4. Conclusiones y acciones

1. **Passkeys:** agregar WebAuthn con SimpleWebAuthn como segundo factor resistente al phishing.
   Prioridad alta.
2. **Juego responsable con señales de conducta:** empezar con reglas simples sobre los eventos que ya se
   registran, y revisar las patentes antes de pasar a un modelo de aprendizaje automático. Prioridad media.
3. **Consenso de varias casas:** cuando las vistas de análisis usen datos reales (deuda T1), estimar la
   probabilidad desde el consenso del mercado, como en Ramesh (2019). Prioridad media.
4. **Vigilancia regulatoria:** revisar cada trimestre las resoluciones de Coljuegos y el impuesto propuesto
   a los depósitos. Prioridad media.

## 5. Fuentes

1. Mindway AI ApS. *Detection of possible problem gambling behaviour* (US11893854B2). Google Patents.
   https://patents.google.com/patent/US11893854
2. *System for automating the detection of problem gambling behaviour and the inhibition and control of
   gaming machine and gambling device functionality* (US10235833B2). Google Patents.
   https://patents.google.com/patent/US10235833
3. Ramesh, S. (2019). *Beating the House: Identifying Inefficiencies in Sports Betting Markets*. arXiv.
   https://arxiv.org/abs/1910.08858
4. MasterKale. *SimpleWebAuthn* [repositorio de código]. GitHub. https://github.com/MasterKale/SimpleWebAuthn
5. OWASP Foundation. (2025). *OWASP Top 10:2025*. https://owasp.org/Top10/2025/
6. Verizon. (2025). *2025 Data Breach Investigations Report*.
   https://www.verizon.com/about/news/2025-data-breach-investigations-report
7. *Juegos de azar ya representan más del 2 % del PIB colombiano*. El Espectador.
   https://www.elespectador.com/economia/juegos-de-azar-ya-representan-mas-del-2-del-pib-colombiano/
8. *Las empresas de apuestas en línea están jalonando el PIB*. La República.
   https://www.larepublica.co/empresas/las-empresas-de-apuestas-en-linea-estan-jalonando-el-pib-asi-esta-compuesto-el-sector-4001977
9. *Recaudo de juegos de suerte y azar en Colombia*. SiGMA World.
   https://sigma.world/es/news/recaudo-juegos-suerte-azar-colombia/
