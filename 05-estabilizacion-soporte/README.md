# 05 · Plan de Estabilización de Soporte

[← Volver al índice](../README.md)

## Objetivo

Profesionalizar y estabilizar el equipo de soporte mediante SLAs formales, dashboards de KPIs, monitoreo proactivo, guardias y un proceso claro de comunicación con proveedores externos.

## Ítems

| # | Ítem | Estado | Prioridad | Fecha | Descripción | Dependencias |
|---|------|--------|-----------|-------|-------------|--------------|
| 1 | Definición de SLAs v2 | 🔄 En progreso | 🟠 Media | — | Deben quedar públicos en un documento para visualización de toda la compañía (puede ser en la wiki). | — |
| 2 | Construcción de dashboards de KPIs | 🔄 En progreso | 🟠 Media | — | KPIs clave sobre la performance del equipo de soporte. | — |
| 3 | Guardias Pasivas | ⏳ To do | 🟠 Media | — | — | — |
| 4 | Monitoreo proactivo v1 | 🔄 En progreso | 🔴 Alta | — | Monitoreo de los procesos clave del Core. Hoy solo hay CloudWatch y ninguna alerta proactiva. | — |
| 5 | Monitoreo proactivo v2 | ⏳ To do | 🔴 Alta | — | — | ELK implementado (ver área 08) |
| 6 | Proceso de comunicación con proveedores | ⏳ To do | 🟠 Media | — | Soporte debe ser el punto de contacto con todos los proveedores externos (Pomelo, Coelsa, etc.). | — |
| 7 | Relevar casos para mapearlos en el BO | ⏳ To do | 🟠 Media | — | — | Equipo de Core |
| 8 | Documentación y capacitación al equipo | ⏳ To do | 🟠 Media | — | — | — |

## Notas y contexto

- El monitoreo proactivo v1 cubre los procesos clave del Core, actualmente sin alertas más allá de CloudWatch.
- El monitoreo v2 está bloqueado hasta que ELK esté desplegado (ver área 08 — Monitoreo y Logging).
- Los SLAs v2 deben ser públicos para toda la compañía.
- El mapeo de casos en el BO tiene dependencia directa del equipo de Core.

## Decisiones pendientes

- [ ] ¿Dónde se publican los SLAs? (Confluence, Notion, etc.)
- [ ] ¿Cuál es el esquema de guardias? (rotación, horarios, compensación)
- [ ] ¿Qué proveedores externos entran en el proceso formal de comunicación?

## Historial de cambios

| Fecha | Cambio | Autor |
|-------|--------|-------|
| Jun 2026 | Creación del documento | — |
