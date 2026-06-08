# 06 · Plan de Migración del Monolito

[← Volver al índice](../README.md)

## Objetivo

Migrar el monolito actual hacia una arquitectura de microservicios de forma gradual, incluyendo la estrategia de datos.

## Ítems

| # | Ítem | Estado | Prioridad | Fecha | Descripción | Dependencias |
|---|------|--------|-----------|-------|-------------|--------------|
| 1 | Definición e implementación de estrategia de migración | ⏳ To do | 🟠 Media | — | Requiere un assessment detallado de Martín, Juanma y Ger. | — |
| 2 | Migración gradual a microservicios | ⏳ To do | 🟠 Media | — | — | — |
| 3 | Migración gradual de datos | ⏳ To do | 🟠 Media | — | — | — |

## Notas y contexto

- El assessment inicial debe ser liderado por Martín, Juanma y Ger.
- La estrategia debe ser gradual para minimizar el riesgo operativo.
- Este plan tiene dependencia implícita con el área de CI/CD (12) y DevOps Infraestructura (11).

## Decisiones pendientes

- [ ] ¿Qué patrón de migración se usará? (Strangler Fig, modular monolith, etc.)
- [ ] ¿Cuáles son los límites de contexto (bounded contexts) identificados?
- [ ] ¿Cuál es el primer servicio candidato a extraer?
- [ ] ¿Existe una estrategia de migración de datos (dual-write, event sourcing, etc.)?

## Historial de cambios

| Fecha | Cambio | Autor |
|-------|--------|-------|
| Jun 2026 | Creación del documento | — |
