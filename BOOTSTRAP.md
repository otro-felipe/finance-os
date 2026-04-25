# BOOTSTRAP

Esta guía explica cómo comenzar `FinanceOS` desde cero.

Si eres un agente y el usuario todavía no ha instalado nada, guíalo usando este documento.

## 1. Preparar variables de entorno

Crear `.env` a partir de `.env.example`.

El ejemplo ya trae un `DATABASE_URL` funcional para el stack Docker del proyecto:

```env
DATABASE_URL="postgresql://finance:finance@db:5432/finance?schema=public"
```

Si el usuario quiere usar una base de datos propia o alojada en otro lado, puede cambiar ese valor.

## 2. Construir e iniciar Docker

Levantar el proyecto:

```bash
docker compose up --build
```

Esto inicia:

- `db`: PostgreSQL
- `app`: Next.js en modo desarrollo

La app queda en `http://localhost:3000`.

## 3. Crear estructura de base de datos

Aplicar migraciones y generar cliente Prisma:

```bash
docker compose run --rm app npx prisma migrate deploy
docker compose run --rm app npm run prisma:generate
```

## 4. Cargar categorías por defecto

El proyecto trae categorías y subcategorías iniciales en el seed.

Para cargarlas:

```bash
docker compose run --rm app npm run prisma:seed
```

Para mostrárselas al usuario:

```bash
docker compose run --rm app npm run db:list:categories
```

## 5. Preguntar si las categorías por defecto sirven

Después de mostrar las categorías iniciales, el agente debería preguntarle al usuario si quiere partir con esa base.

Si al usuario le gustan:

- mantenerlas,
- verificar que la app levanta bien,
- y continuar con el flujo normal.

## 6. Si no le gustan, personalizarlas

Si el usuario no quiere las categorías por defecto, hay dos opciones:

### Opción A

Que el usuario las cree y edite manualmente desde la UI de Configuración.

### Opción B

Que el agente las cree por él.

Para eso existe este script:

```bash
docker compose run --rm app npm run db:upsert:categories -- /app/tmp/categories.json
```

El archivo debe ser un JSON con este formato:

```json
[
  {
    "name": "Esencial fijo",
    "kind": "EXPENSE",
    "budget": "900000",
    "subcategories": ["Arriendo", "Luz", "Internet"]
  },
  {
    "name": "Income",
    "kind": "INCOME",
    "budget": null,
    "subcategories": ["Sueldo", "Bono"]
  }
]
```

Notas:

- `kind` debe ser `INCOME`, `EXPENSE` o `UNCHARGEABLE`.
- `budget` puede ser string, number o `null`.
- El script hace upsert: crea o actualiza categorías y subcategorías.

## 7. Verificación recomendada al comenzar

Como este proyecto normalmente se opera en `dev`, la verificación recomendada al inicio es:

```bash
docker compose run --rm app npm run verify
```

Eso corre una validación liviana de tipos sin ensuciar `.next`.

Si quieres hacer una validación más pesada:

```bash
docker compose run --rm app npm run build
```

Pero normalmente no hace falta para el flujo diario.

## 8. Si `build` rompe el entorno dev

En este repo, `next build` puede dejar artefactos incompatibles con `next dev`.

Si eso ocurre:

```bash
rm -rf .next
docker compose restart app
```

## 9. Flujo operativo después del bootstrap

Cuando el proyecto ya está listo:

1. El humano entrega cualquier fuente que el agente pueda interpretar.
2. El agente extrae la información.
3. El agente la normaliza a CSV.
4. El agente usa la skill basada en CSV para cargar movimientos.
5. El humano revisa movimientos, clasificación y `accountingDate`.
