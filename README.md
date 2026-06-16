# Deuda Técnica — Wayni

Repositorio de seguimiento de deuda técnica de la compañía. Centraliza iniciativas pendientes, en curso y completadas, con una API REST y UI web para gestión en tiempo real.

## Estructura del proyecto

```
deuda-tecnica/
├── backend/
│   ├── src/              ← API REST (Express + TypeScript + SQLite)
│   ├── data/             ← Base de datos SQLite (local, en .gitignore)
│   ├── package.json
│   └── Dockerfile
├── public/               ← UI web (HTML/CSS/JS vanilla)
│   ├── index.html
│   ├── style.css
│   └── app.js
├── docker-compose.yml    ← Orquestación Docker
├── build.js              ← [Legacy] Regenera index.html estático
├── new-area.js           ← [Legacy] Crea área interactivamente
├── README.md             ← Este archivo
├── AGENTS.md             ← Instrucciones para asistentes AI
└── NN-nombre-area/
    └── README.md         ← Exportación desde la base (no editar a mano)
```

---

## Requisitos del sistema

| Requisito | Versión mínima |
|-----------|----------------|
| Node.js   | 18 o superior  |
| Navegador | Chrome, Firefox, Safari, Edge — cualquier versión moderna |
| Docker    | 24+ (opcional) |

---

## Cómo usar (modo desarrollo)

### Iniciar el servidor

```bash
cd backend
npm install
npm run seed          # importa datos desde READMEs existentes
npm run dev           # http://localhost:3000
```

### Con Docker

```bash
docker compose up --build
# http://localhost:3000
```

### Workflow habitual

1. Iniciar el servidor: `cd backend && npm run dev`
2. Abrir `http://localhost:3000`
3. Gestionar áreas, ítems y decisiones desde la UI
4. Exportar a README con el botón **Exportar READMEs**
5. Commitear los cambios:

```bash
git add -A
git commit -m "área NN: marcar ítem X como completado"
git push
```

> **Convención de commits:**
> - `área NN: <descripción>` — cambios en un área específica
> - `nueva área: NN-slug` — nueva área agregada
> - `seed: importar datos iniciales` — primera importación
> - `docs: <descripción>` — cambios en docs

### Exportar READMEs

La UI tiene botón **Exportar READMEs** en el header. También desde CLI:

```bash
cd backend && npx tsx src/routes/export.ts
```

---

## API REST

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/areas` | Lista todas las áreas |
| GET | `/api/areas/:id` | Área con ítems, decisiones e historial |
| POST | `/api/areas` | Crea área |
| PUT | `/api/areas/:id` | Actualiza área |
| DELETE | `/api/areas/:id` | Elimina área |
| GET | `/api/items/area/:areaId` | Ítems de un área |
| POST | `/api/items/area/:areaId` | Crea ítem |
| PUT | `/api/items/:id` | Actualiza ítem |
| DELETE | `/api/items/:id` | Elimina ítem |
| POST | `/api/decisions/area/:areaId` | Crea decisión |
| PUT | `/api/decisions/:id` | Actualiza decisión |
| DELETE | `/api/decisions/:id` | Elimina decisión |
| POST | `/api/export/area/:areaId` | Exporta un área a README |
| POST | `/api/export/all` | Exporta todas las áreas |
| GET | `/api/stats` | Estadísticas globales |

Los READMEs Markdown se mantienen como **formato de exportación** (no fuente de verdad). La base de datos SQLite es la fuente de verdad actual.

---

## Legacy (scripts originales)

Los scripts `build.js`, `new-area.js` y `migrate-dates.js` se mantienen por compatibilidad. No se usan en el flujo nuevo. Ver `AGENTS.md` para más detalles.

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
