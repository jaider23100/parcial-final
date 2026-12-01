# Autodiagnóstico CMMI — equipo LaCASA

Ítem A7 de la lista de chequeo. Referencia: CMMI para Desarrollo, representación por etapas.

## Nivel alcanzado: 2 (Gestionado), con prácticas del nivel 3

| Área de proceso (nivel 2) | ¿Se practica? | Evidencia |
| --- | --- | --- |
| Gestión de requisitos (REQM) | Sí | La lista de chequeo del examen y `CLAUDE.md` fijan qué se construye; cada ítem tiene una ruta de evidencia |
| Planificación del proyecto (PP) | Parcial | Plan SQA con objetivos y metas (`docs/calidad/plan_sqa.md`). No hay cronograma ni estimación formal de esfuerzo, salvo la de la deuda técnica |
| Monitoreo y control del proyecto (PMC) | Parcial | Las métricas se recalculan con `pnpm metricas`, pero no hay reuniones de seguimiento con acta |
| Medición y análisis (MA) | Sí | Métricas definidas, con procedimiento y umbral (`docs/calidad/metricas.md`) |
| Aseguramiento de calidad del proceso y del producto (PPQA) | Sí | Quality gate automático en `pnpm check` y en CI |
| Gestión de configuración (CM) | Sí | Git con ramas, Conventional Commits y tags de versión (`docs/calidad/configuracion.md`) |
| Gestión de acuerdos con proveedores (SAM) | No aplica | No hay proveedores contratados. Las dependencias de código se controlan con SCA y versiones fijadas |

Prácticas del nivel 3 que ya existen: **verificación** (pruebas, SAST, SCA), **validación** (recorridos con
el usuario, ver `docs/calidad/vv.md`) y una **gestión de riesgos** básica (modelo STRIDE en
`docs/seguridad/stride.md`). No se llega al nivel 3 porque los procesos no están definidos para la
organización, sino solo para este proyecto, y no hay un programa de formación.

## Justificación del nivel

El nivel 2 exige que los procesos se planifiquen, se ejecuten, se midan y se controlen en cada proyecto.
LaCASA lo cumple en calidad, configuración y medición, porque esas tareas están automatizadas y dejan
evidencia. Las debilidades están en la planificación y en el seguimiento: no hay cronograma, estimaciones
ni actas.

## Plan de mejora

| Prioridad | Acción | Área | Meta |
| --- | --- | --- | --- |
| 1 | Usar un tablero de issues (GitLab o GitHub) con una estimación por tarea y un hito por versión | PP, PMC | Toda tarea con estimación y responsable |
| 2 | Hacer obligatoria la revisión de un par por merge request, con la lista del plan SQA | PPQA, VER | 100 % de los merge con revisión |
| 3 | Agregar pruebas de integración de la API (deuda T2) | VER | Cubrir las 13 rutas |
| 4 | Una reunión corta por semana con acta en `docs/actas/`: avance, métricas y riesgos | PMC | Una acta por semana |
| 5 | Volver plantillas reutilizables el plan SQA, la tabla V&V y el registro de defectos | OPD (nivel 3) | Usarlas en el próximo proyecto |
