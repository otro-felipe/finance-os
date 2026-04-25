# AGENTS

## Qué es este proyecto

`FinanceOS` es una herramienta personal para registrar, revisar y reclasificar movimientos financieros con apoyo de agentes.

No es una aplicación de producción generalista. No está diseñada como producto multiusuario, ni como servicio expuesto públicamente, ni con supuestos de alta escala.

Si el usuario no ha instalado nada aún, puedes guiarlo usando `BOOTSTRAP.md`.

## Supuesto operativo

El sistema vive en un computador personal o en un servidor dedicado del dueño.

El flujo principal esperado es:

1. Un humano entrega imágenes, capturas, PDFs, estados de cuenta o cualquier otro formato al agente.
2. El agente interpreta la fuente.
3. El agente transforma esa información a CSV estructurado.
4. El agente usa la skill del repo, que está basada en CSV.
5. El agente carga o corrige movimientos en la base de datos.
6. El humano revisa la clasificación y la fecha contable en la UI.

La entrada no está limitada por el proyecto. La única limitación real es la capacidad del agente para interpretar el material fuente.

## Regla importante para agentes

- El agente puede leer cualquier formato que sea capaz de interpretar.
- Pero para interactuar con el flujo del repo debe convertir la información a CSV.
- La skill de este proyecto está pensada para trabajar sobre CSV, no sobre PDFs o imágenes directamente.

## Cómo deben pensar los agentes sobre este repo

- Priorizar pragmatismo sobre complejidad de producto.
- No introducir arquitectura enterprise innecesaria.
- No asumir múltiples usuarios, roles o permisos si no se piden explícitamente.
- Favorecer flujos simples, auditables y fáciles de corregir manualmente.
- Mantener el proyecto operable por una sola persona.

## Modelo mental de datos

- `date`: fecha raw/original del movimiento.
- `accountingDate`: fecha contable usada para período, dashboard y reportes.
- La fecha raw se usa para detectar posibles duplicados en importación.
- La fecha contable define dónde cae el movimiento en el análisis mensual.

## Restricciones de diseño

- La UI debe ser utilitaria y rápida de corregir.
- La app puede apoyarse en agentes para tareas semiestructuradas.
- Las acciones destructivas deben ser claras.
- Si hay movimientos asociados, no se debe permitir eliminar categorías o subcategorías.

## Qué evitar

- Features de producto tipo onboarding, billing, auth compleja o colaboración en tiempo real.
- Complejidad operativa que no aporte al uso personal.
- Automatismos opacos que dificulten depuración o revisión manual.

## Preferencias prácticas

- Usa Docker como forma preferida de operar este repo.
- Prefiere Docker porque esta herramienta está pensada para correr de forma personal pero reproducible, con una base de datos conocida y sin depender del entorno local del host.
- Evita instalar dependencias del proyecto en la máquina host si el mismo flujo puede correrse dentro del contenedor `app`.
- Mantén documentación simple y orientada al uso real.
- Si agregas flujos para agentes, recuerda que la entrada puede ser cualquier formato interpretable, pero la skill local trabaja sobre CSV.
- Si agregas importadores, conserva trazabilidad entre fuente, fecha raw y fecha contable.
- Para verificaciones rápidas, prefiere `npm run verify` o `npm run typecheck` sobre `npm run build`.
- Reserva `npm run build` para validaciones más pesadas o hitos importantes, porque puede ensuciar `.next` del entorno dev.

## Comandos típicos

- Levantar entorno: `docker compose up`
- Levantar entorno construyendo imágenes: `docker compose up --build`
- Aplicar migraciones: `docker compose run --rm app npx prisma migrate deploy`
- Generar cliente Prisma: `docker compose run --rm app npm run prisma:generate`
- Seed inicial: `docker compose run --rm app npm run prisma:seed`
- Ver categorías actuales: `docker compose run --rm app npm run db:list:categories`
- Verificar integridad: `docker compose run --rm app npm run verify`
- Abrir Prisma Studio: `docker compose run --rm app npm run prisma:studio`
- Importar movimientos desde CSV: `docker compose run --rm app npm run db:import -- /app/tmp/<archivo>.csv`
- Crear o actualizar categorías desde JSON: `docker compose run --rm app npm run db:upsert:categories -- /app/tmp/categories.json`

Cuando el usuario no tenga nada instalado todavía, usa `BOOTSTRAP.md` como guía principal.
