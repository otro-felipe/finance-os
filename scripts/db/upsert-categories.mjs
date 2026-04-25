import fs from "node:fs/promises";
import path from "node:path";
import { prisma, requireArg, withDatabase } from "./_common.mjs";

const filePath = requireArg(
  Object.fromEntries(
    process.argv.slice(2).map((value, index) => [`arg${index}`, value]),
  ),
  "arg0",
);

function assertString(value, label) {
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`Invalid ${label}`);
  }

  return value.trim();
}

function assertBudget(value) {
  if (value == null || value === "") {
    return null;
  }

  if (typeof value !== "string" && typeof value !== "number") {
    throw new Error("Invalid budget");
  }

  return String(value);
}

function assertKind(value) {
  const normalized = assertString(value, "kind").toUpperCase();

  if (!["INCOME", "EXPENSE", "UNCHARGEABLE"].includes(normalized)) {
    throw new Error(`Invalid kind: ${value}`);
  }

  return normalized;
}

function assertSubcategories(value) {
  if (!Array.isArray(value)) {
    throw new Error("Subcategories must be an array");
  }

  return value.map((item) => assertString(item, "subcategory"));
}

await withDatabase(async () => {
  const rawText = await fs.readFile(filePath, "utf8");
  const parsed = JSON.parse(rawText);

  if (!Array.isArray(parsed)) {
    throw new Error("Input file must contain an array of categories");
  }

  let categoriesUpserted = 0;
  let subcategoriesUpserted = 0;

  for (const item of parsed) {
    const name = assertString(item.name, "name");
    const kind = assertKind(item.kind);
    const budget = assertBudget(item.budget);
    const subcategories = assertSubcategories(item.subcategories ?? []);

    const category = await prisma.category.upsert({
      where: {
        name_kind: {
          name,
          kind,
        },
      },
      update: {
        budget,
      },
      create: {
        name,
        kind,
        budget,
      },
    });

    categoriesUpserted += 1;

    for (const subcategoryName of subcategories) {
      await prisma.subcategory.upsert({
        where: {
          categoryId_name: {
            categoryId: category.id,
            name: subcategoryName,
          },
        },
        update: {},
        create: {
          categoryId: category.id,
          name: subcategoryName,
        },
      });

      subcategoriesUpserted += 1;
    }
  }

  console.log(
    JSON.stringify(
      {
        file: path.basename(filePath),
        categoriesUpserted,
        subcategoriesUpserted,
      },
      null,
      2,
    ),
  );
});
