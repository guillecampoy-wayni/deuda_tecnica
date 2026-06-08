# 11 · Plan de Estabilización de DevOps — Infraestructura

[← Volver al índice](../README.md)

## Objetivo

Realizar un assessment completo del estado de la infraestructura actual, estandarizar variables de entorno, optimizar costos e implementar los hallazgos para estabilizar la plataforma.

## Ítems

| # | Ítem | Estado | Prioridad | Fecha | Descripción | Dependencias |
|---|------|--------|-----------|-------|-------------|--------------|
| 1 | Assessment completo del estado de infra | ⏳ To do | 🔴 Alta | — | Prioridad urgente. Analizar tablas, servicios y UEIs. Muchos incidentes están relacionados con la infra. | Contratación DevOps full time |
| 2 | Estandarización de variables de entorno | ⏳ To do | 🟠 Media | — | Variables dispersas en Terraform, repos de GitHub, etc. Complejo hacer tracking. | — |
| 3 | Implementar hallazgos del assessment | ⏳ To do | 🟠 Media | — | — | Assessment completado |
| 4 | Definir estrategia de optimización de costos | ⏳ To do | 🟠 Media | — | — | — |
| 5 | Documentación y capacitación al equipo | ⏳ To do | 🟠 Media | — | — | — |

## Notas y contexto

- El assessment es urgente: muchos UEIs (Unexpected Engineering Incidents) están relacionados con el estado de la infra.
- Las variables de entorno están fragmentadas entre Terraform y repos de GitHub, dificultando el tracking y la auditoría.
- Este área es prerequisito para implementar correctamente los hallazgos de CI/CD (12) y Seguridad (13).

## Dependencias externas

- Contratación de un **DevOps full time** adicional es prerequisito para el ítem 1.

## Decisiones pendientes

- [ ] ¿Ya está en curso la contratación del segundo DevOps?
- [ ] ¿Existe una herramienta centralizada para gestión de variables de entorno? (HashiCorp Vault, AWS Secrets Manager, etc.)
- [ ] ¿Cuál es el baseline de costos actual en AWS?

## Historial de cambios

| Fecha | Cambio | Autor |
|-------|--------|-------|
| Jun 2026 | Creación del documento | — |
