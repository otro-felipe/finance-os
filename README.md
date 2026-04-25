# FinanceOS

Aplicación personal para consolidar, revisar y clasificar movimientos financieros con ayuda de agentes.

La idea del proyecto no es ser un SaaS ni una app multiusuario de producción. Está pensada para correr en un computador personal o en un servidor dedicado, con una sola base de datos propia y un flujo operado por el dueño.

## Propósito

El flujo esperado es:

1. Recibir imágenes, pantallazos, PDFs o estados de cuenta.
2. Entregárselos a un agente como Codex, Claude u OpenClaw.
3. El agente interpreta el material fuente, sin limitarse a un formato específico.
4. El agente normaliza la información a CSV.
5. El agente usa la skill de este repo, que se basa en CSV, para cargar los movimientos a la base de datos.
6. Revisarlos, corregir categoría/subcategoría y definir la `accounting date`.

La entrada no está limitada a un tipo de archivo específico. Puede ser imágenes, capturas, PDFs, estados de cuenta o cualquier formato que el agente sea capaz de leer e interpretar. La limitación práctica no es el proyecto, sino la capacidad del agente para entender la fuente.

La `date` representa la fecha raw usada para importación y detección de posibles duplicados. La `accountingDate` representa el período contable en que el movimiento debe contarse.

## Stack

- Next.js
- React
- MUI
- Prisma
- PostgreSQL
- Docker Compose

## Requisitos

- Docker
- Docker Compose

## Instalación

1. Clona este repositorio.
2. Crea tu archivo de entorno a partir de `.env.example`.
3. Levanta la base de datos y la app:

```bash
docker compose up --build
```

La app quedará disponible en [http://localhost:3000](http://localhost:3000).

## Variables de entorno

Ejemplo base:

```env
DATABASE_URL="postgresql://finance:finance@db:5432/finance?schema=public"
```

## Base de datos

Si necesitas aplicar migraciones manualmente:

```bash
docker compose run --rm app npx prisma migrate deploy
docker compose run --rm app npm run prisma:generate
```

## Desarrollo

Levantar entorno:

```bash
docker compose up
```

Verificación de integridad:

```bash
docker compose run --rm app npm run verify
```

## Importación de movimientos

El repo incluye scripts de base de datos en `scripts/db/`. El importador acepta fecha raw y fecha contable:

- `date`: fecha original del movimiento.
- `accountingDate`: fecha contable opcional. Si no viene, se usa `date`.

El importador usa la fecha raw para detectar posibles duplicados.

## Uso con agentes

Este proyecto está pensado para ser operado por agentes. El flujo ideal es que el agente:

- reciba un documento fuente,
- extraiga movimientos desde cualquier formato que pueda interpretar,
- normalice columnas a CSV,
- use la skill del repo, que trabaja sobre CSV,
- importe o edite registros,
- y luego deje la revisión final en la UI.

## Alcance

- Herramienta personal.
- Un único operador.
- Base de datos privada.
- Sin hardening de producto ni objetivos de escala.

Si quieres algo multiusuario, público o con requisitos estrictos de seguridad operativa, eso debe tratarse como otro proyecto.
