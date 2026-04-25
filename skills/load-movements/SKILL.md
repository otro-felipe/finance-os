---
name: finance-import
description: Use when importing finance movements into this repo from CSV files, or when categorizing imported rows using the local database categories and subcategories. Prefer the repo scripts under scripts/db and the temporary file flow under tmp/.
---

# Finance Import

Use this skill when loading movements into the local finance database.

## Workflow

1. Create or place the source CSV inside `tmp/`.
2. Read `skills/load-movements/MEMORY.md` before categorizing rows to reuse prior decisions.
3. Infer categories and subcategories as far as possible from merchant name, reason, and prior memory.
4. Convert the file into the canonical CSV format expected by `scripts/db/import-movements.mjs`.
5. Import with the repo script.
6. Delete the CSV from `tmp/` only after a successful import, unless the user explicitly asks to keep it.

## Canonical CSV

Expected columns:

- `date`
- `amount`
- `business`
- `reason`
- `source`
- `raw_description`
- `subcategory`
- `reviewed`

Accepted aliases in the importer include Spanish names such as `fecha`, `monto`, `comercio`, `descripcion`, `detalle`, `glosa`, `subcategoria`, and `revisado`.

## Repo Scripts

- `node scripts/db/import-movements.mjs <csv_path>`
- `node scripts/db/list-categories.mjs`
- `node scripts/db/list-movements.mjs --limit 50`
- `node scripts/db/edit-movement.mjs --id <movement_id> [fields...]`
- `node scripts/db/delete-movement.mjs --id <movement_id>`

When there is ambiguity:

- prefer inference backed by `skills/load-movements/MEMORY.md`
- otherwise choose the narrowest plausible subcategory
- if confidence is low, surface the uncertain rows clearly before importing
