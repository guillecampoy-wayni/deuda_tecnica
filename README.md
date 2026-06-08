# Deuda Técnica — Wayni

Repositorio de seguimiento de deuda técnica de la compañía. Centraliza iniciativas pendientes, en curso y completadas en documentos Markdown versionables, con una interfaz web local para presentaciones y seguimiento de evolución temporal.

## Estructura del proyecto

```
deuda-tecnica/
├── index.html          ← UI web (abrir directo en browser, sin servidor)
├── build.js            ← Regenera index.html a partir de los README de cada área
├── new-area.js         ← Crea una nueva área interactivamente
├── migrate-dates.js    ← Migración one-time: agrega columna Fecha a tablas existentes
├── README.md           ← Este archivo — índice y documentación del proyecto
└── NN-nombre-area/
    └── README.md       ← Documento de cada área (fuente de verdad)
```

Los archivos Markdown son la **fuente de verdad**. El `index.html` es un artefacto generado — no se edita a mano.

---

## Requisitos del sistema

| Requisito | Versión mínima |
|-----------|----------------|
| Node.js   | 14 o superior  |
| Navegador | Chrome, Firefox, Safari, Edge — cualquier versión moderna |
| Git       | cualquier versión |

No requiere servidor web ni dependencias npm (`package.json`). El HTML se abre como archivo local (`file://`).

---

## Cómo usar

### Ver el reporte

Abrir `index.html` directamente en el browser (doble clic o arrastrar al browser).

### Actualizar un ítem existente

1. Editar el `README.md` del área correspondiente (`NN-nombre-area/README.md`).
2. Cambiar el `Estado` y, si el ítem pasa a `✅ Completado`, agregar la fecha en la columna `Fecha` (`YYYY-MM-DD`).
3. Desde la raíz del proyecto, regenerar la UI:

```bash
node build.js
```

4. Refrescar el browser.

### Agregar una nueva área

Usar el script interactivo:

```bash
node new-area.js
```

El script solicita número, slug, título y objetivo, crea el directorio `NN-nombre/` con un `README.md` prearmado, y al terminar ofrece correr `build.js` automáticamente.

Alternativamente, copiar la plantilla de la sección [Template de área](#template-de-área) más abajo.

### Agregar un ítem a un área existente

Editar la tabla `## Ítems` del README del área. Cada fila nueva:

```
| N | Nombre del ítem | ⏳ To do | Alta | — | Descripción breve | Dependencias o — |
```

Columnas: `# | Ítem | Estado | Prioridad | Fecha | Descripción | Dependencias`

**Estados válidos:**

| Valor en tabla | Significado |
|----------------|-------------|
| `⏳ To do` | Pendiente |
| `🔄 En progreso` | En curso |
| `✅ Completado` | Terminado — completar columna Fecha |
| `🔴 Bloqueado` | Bloqueado por dependencia externa |

**Prioridades válidas:** `Alta`, `Media`, `Baja`

**Formato de fecha:** `YYYY-MM-DD` (ej: `2026-06-15`). Se agrupa por mes para el gráfico de evolución.

---

## Flujo de trabajo con Git

```bash
# Clonar (primera vez)
git clone <repo-url>
cd deuda-tecnica

# Workflow habitual
git pull                             # traer últimos cambios del equipo
# ... editar README de un área ...
node build.js                        # regenerar index.html
git add -A
git commit -m "área 05: marcar ítem X como completado [2026-06-08]"
git push
```

> **Convención de commits:**
> - `área NN: <descripción>` — cambios en un área específica
> - `nueva área: NN-slug` — nueva área agregada
> - `build: regenerar index.html` — solo rebuild sin cambios de contenido
> - `docs: <descripción>` — cambios en README raíz u otros docs generales

El `index.html` **se versiona** — permite que cualquier persona con acceso al repo lo abra sin instalar Node.

---

## Template de área

Para crear un área manualmente, crear `NN-nombre-area/README.md` con este contenido:

```markdown
# NN · Título del Área

[← Volver al índice](../README.md)

## Objetivo

Descripción del problema que esta área de deuda técnica busca resolver.

## Ítems

| # | Ítem | Estado | Prioridad | Fecha | Descripción | Dependencias |
|---|------|--------|-----------|-------|-------------|--------------|
| 1 | Nombre del ítem | ⏳ To do | Alta | — | Descripción del ítem | — |

## Decisiones pendientes

- [ ] Decisión pendiente de tomar

## Dependencias externas

- Ninguna

## Historial de cambios

| Fecha | Cambio | Responsable |
|-------|--------|-------------|
| YYYY-MM-DD | Creación del documento | Nombre |
```

Luego ejecutar `node build.js`.

---

## Áreas actuales

| # | Área | Prioridad | Estado |
|---|------|-----------|--------|
| 01 | [Estándares de Reporting y Métricas](./01-estandares-reporting-metricas/README.md) | Alta | 🔄 En progreso |
| 02 | [Plan de Transición Tincho](./02-plan-transicion-tincho/README.md) | Alta | 🔄 En progreso |
| 03 | [Migración Core Conexa](./03-migracion-core-conexa/README.md) | Alta | 🔄 En progreso |
| 04 | [Nueva Estructura de SQUADs](./04-nueva-estructura-squads/README.md) | Alta | 🔄 En progreso |
| 05 | [Estabilización de Soporte](./05-estabilizacion-soporte/README.md) | Alta | 🔄 En progreso |
| 06 | [Migración del Monolito](./06-migracion-monolito/README.md) | Media | ⏳ Por hacer |
| 07 | [Contenido Dinámico (CMS, i18n)](./07-contenido-dinamico-cms/README.md) | Media | 🔄 En progreso |
| 08 | [Monitoreo y Logging](./08-monitoreo-logging/README.md) | Alta | 🔄 En progreso |
| 09 | [Control de Calidad (QA & QC)](./09-control-calidad-qa/README.md) | Alta | ⏳ Por hacer |
| 10 | [Mejora de Procesos de Desarrollo](./10-mejora-procesos-desarrollo/README.md) | Alta | 🔄 En progreso |
| 11 | [DevOps — Infraestructura](./11-devops-infraestructura/README.md) | Alta | ⏳ Por hacer |
| 12 | [DevOps — CI/CD Pipelines](./12-devops-cicd/README.md) | Media | 🔄 En progreso |
| 13 | [Seguridad](./13-seguridad/README.md) | Alta | ⏳ Por hacer |
| 14 | [Proyectos de AI](./14-proyectos-ai/README.md) | Media | 🔄 En progreso |
| 15 | [PCI](./15-pci/README.md) | — | ⚠️ A definir |
| 16 | [Data Analytics](./16-data-analytics/README.md) | — | ⚠️ A definir |

---

## Dependencias transversales

- QA, DevOps y Seguridad parcialmente bloqueados por contratación de **DevOps full time** y/o **DevSecOps**.
- Monitoreo v2 depende de ELK implementado.
- Mapeo de casos en BO depende del equipo de Core.
- Data Analytics y PCI pendientes de definición estratégica.
