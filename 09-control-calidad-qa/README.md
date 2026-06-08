# 09 · Plan de Control de Calidad (QA & QC)

[← Volver al índice](../README.md)

## Objetivo

Establecer una estrategia integral de calidad: procesos de QA/QC, análisis estático con SonarQube, quality gates, testing automatizado (unitario e integración) y pipeline de CI/CD con testing integrado.

## Ítems

| # | Ítem | Estado | Prioridad | Fecha | Descripción | Dependencias |
|---|------|--------|-----------|-------|-------------|--------------|
| 1 | Definición e implementación de estrategia de QA y QC | ⏳ To do | 🔴 Alta | — | — | Contratación DevOps full time |
| 2 | Documentación y capacitación al equipo | ⏳ To do | 🔴 Alta | — | — | — |
| 3 | Implementación de SonarQube | ⏳ To do | 🟠 Media | — | Evaluar compra de versión Developer (la Community tiene limitaciones). | — |
| 4 | Implementación de Quality Gates | ⏳ To do | 🟠 Media | — | — | — |
| 5 | Implementación de Unit Testing | ⏳ To do | 🟠 Media | — | — | — |
| 6 | Implementación de Tests de integración | ⏳ To do | 🟠 Media | — | — | — |
| 7 | Integración con CI/CD | ⏳ To do | 🟠 Media | — | — | — |
| 8 | Contratación y onboarding QA | ⏳ To do | 🟠 Media | — | — | — |

## Notas y contexto

- Los ítems de alta prioridad están bloqueados por la contratación de un DevOps full time.
- SonarQube Community tiene limitaciones; se recomienda evaluar la versión Developer para obtener análisis por rama, entre otras funcionalidades.
- La integración con CI/CD vincula este área con el área 12 (DevOps — CI/CD Pipelines).

## Decisiones pendientes

- [ ] ¿Se compra SonarQube Developer o se continúa con Community?
- [ ] ¿Cuáles son los quality gates mínimos aceptables para un merge?
- [ ] ¿Qué cobertura de tests es el objetivo inicial (% de cobertura)?
- [ ] ¿Se contrata un QA interno o se terceriza?

## Historial de cambios

| Fecha | Cambio | Autor |
|-------|--------|-------|
| Jun 2026 | Creación del documento | — |
