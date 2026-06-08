# 08 · Plan de Monitoreo y Logging

[← Volver al índice](../README.md)

## Objetivo

Implementar una plataforma centralizada de observabilidad (ELK stack) con dashboards, alertas proactivas, health checks de infra y APIs, y capacidad de gestión de pods/clusters sin intervención del DevOps.

## Ítems

| # | Ítem | Estado | Prioridad | Fecha | Descripción | Dependencias |
|---|------|--------|-----------|-------|-------------|--------------|
| 1 | Evaluación y selección de herramientas | ✅ Completado | 🔴 Alta | — | Incluye herramienta con UI para ver vida de pods/clusters y reiniciar contenedores sin DevOps (opciones: Portainer, Kubernetes UI). | Contratación DevOps full time |
| 2 | Deploy de ELK en AWS | 🔄 En progreso | 🔴 Alta | — | Elasticsearch, Logstash, Kibana desplegados en AWS. | — |
| 3 | Set up de ELK | ⏳ To do | 🔴 Alta | — | Configuración post-deploy. | — |
| 4 | Configuración de dashboards de monitoreo | ⏳ To do | 🔴 Alta | — | — | — |
| 5 | Set up de alertas | ⏳ To do | 🔴 Alta | — | — | — |
| 6 | Set up de health checks | ⏳ To do | 🔴 Alta | — | No solo APIs: también infra (pods, load balancers, bastiones, BBDDs, nodos, etc.). | — |
| 7 | Documentación y capacitación al equipo | ⏳ To do | 🟠 Media | — | — | — |

## Notas y contexto

- La selección de herramientas está completada.
- ELK (Elasticsearch + Logstash + Kibana) es la stack seleccionada, a desplegar en AWS.
- Los health checks deben cubrir toda la infra: pods, load balancers, bastiones, bases de datos y nodos — no solo APIs.
- Esta área es prerequisito para el **Monitoreo proactivo v2** del área de Soporte (05).
- Se evaluaron Portainer y la UI nativa de Kubernetes para la gestión de clusters.

## Decisiones pendientes

- [ ] ¿Se optó por Portainer o la UI de Kubernetes? ¿Está ya contratado el segundo DevOps?
- [ ] ¿Cuáles son los SLAs de las alertas? (tiempo de respuesta esperado por severidad)
- [ ] ¿Qué logs se ingestan primero en ELK?

## Historial de cambios

| Fecha | Cambio | Autor |
|-------|--------|-------|
| Jun 2026 | Creación del documento | — |
