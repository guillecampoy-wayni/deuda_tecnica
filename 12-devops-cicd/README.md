# 12 · Plan de Estabilización de DevOps — CI/CD Pipelines

[← Volver al índice](../README.md)

## Objetivo

Seleccionar e implementar herramientas de CI/CD, configurar ambientes (QA, staging), automatizar builds y deploys con rollback, e integrar testing automatizado en los pipelines.

## Ítems

| # | Ítem | Estado | Prioridad | Fecha | Descripción | Dependencias |
|---|------|--------|-----------|-------|-------------|--------------|
| 1 | Evaluación y selección de herramientas de CI/CD | ⏳ To do | 🟠 Media | — | — | Contratación DevOps full time |
| 2 | Set up de ambientes (QA, staging, etc.) | 🔄 En progreso | 🔴 Alta | — | — | — |
| 3 | Creación de builds automáticos por microservicio | ⏳ To do | 🟠 Media | — | — | — |
| 4 | Testing automatizado integrado en pipelines | ⏳ To do | 🟠 Media | — | — | — |
| 5 | Automatización de deploys con rollbacks | ⏳ To do | 🟠 Media | — | Ya existe un pipeline creado el año pasado; por seguridad solo lo ejecutan Tincho o Chivi. Sumar a Ger. Mejora: rollbacks también por tags (no solo commits). | — |
| 6 | Documentación y capacitación al equipo | ⏳ To do | 🟠 Media | — | — | — |

## Notas y contexto

- Ya existe un pipeline de deploy automatizado creado el año pasado, pero por razones de seguridad solo lo ejecutan Tincho o Chivi. Se debe dar acceso a Ger.
- Mejora pendiente para el pipeline: soportar rollbacks por tags además de commits.
- El set up de ambientes ya está en progreso.
- La selección de herramientas está bloqueada por la contratación del segundo DevOps.

## Decisiones pendientes

- [ ] ¿Qué herramienta de CI/CD se evalúa? (GitHub Actions, ArgoCD, Jenkins, etc.)
- [ ] ¿Cuántos ambientes se necesitan? (dev, QA, staging, prod)
- [ ] ¿Se documenta el pipeline existente antes de modificarlo?
- [ ] ¿Cuándo se le da acceso a Ger al pipeline de deploy?

## Historial de cambios

| Fecha | Cambio | Autor |
|-------|--------|-------|
| Jun 2026 | Creación del documento | — |
