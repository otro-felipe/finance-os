import fs from "node:fs/promises";
import path from "node:path";
import {
  parseBoolean,
  parseCsv,
  parseDateInput,
  prisma,
  requireArg,
  withDatabase,
} from "./_common.mjs";

function normalizeKey(value) {
  return value
    .normalize("NFD")
    .replaceAll(/\p{Diacritic}/gu, "")
    .trim()
    .toLowerCase();
}

function pick(record, aliases) {
  const normalizedEntries = Object.entries(record).map(([key, value]) => [
    normalizeKey(key),
    value,
  ]);

  for (const alias of aliases) {
    const match = normalizedEntries.find(([key]) => key === alias);
    if (match) {
      return match[1];
    }
  }

  return "";
}

function normalizeText(value) {
  return (value ?? "").trim().toLowerCase();
}

function buildDuplicateKey({
  amount,
  business,
  date,
  rawDescription,
  reason,
  source,
}) {
  return JSON.stringify({
    amount: String(amount).trim(),
    business: normalizeText(business),
    date: date.toISOString(),
    rawDescription: normalizeText(rawDescription),
    reason: normalizeText(reason),
    source,
  });
}

const filePath = requireArg(
  Object.fromEntries(
    process.argv.slice(2).map((value, index, values) => [`arg${index}`, value]),
  ),
  "arg0",
);

await withDatabase(async () => {
  const csvText = await fs.readFile(filePath, "utf8");
  const records = parseCsv(csvText);

  if (records.length === 0) {
    throw new Error("CSV is empty");
  }

  const subcategories = await prisma.subcategory.findMany({
    include: { category: true },
  });
  const existingMovements = await prisma.movement.findMany({
    select: {
      amount: true,
      business: true,
      date: true,
      rawDescription: true,
      reason: true,
      source: true,
    },
  });

  const subcategoryMap = new Map(
    subcategories.map((subcategory) => [
      normalizeKey(subcategory.name),
      subcategory,
    ]),
  );
  const knownDuplicateKeys = new Set(
    existingMovements.map((movement) =>
      buildDuplicateKey({
        amount: movement.amount.toString(),
        business: movement.business,
        date: movement.date,
        rawDescription: movement.rawDescription,
        reason: movement.reason,
        source: movement.source,
      }),
    ),
  );

  let inserted = 0;
  const errors = [];

  for (const record of records) {
    try {
      const date = pick(record, ["date", "fecha"]);
      const amount = pick(record, ["amount", "monto"]);
      const business = pick(record, ["business", "buisness", "comercio"]);
      const reason = pick(record, ["reason", "descripcion", "detalle", "glosa"]);
      const subcategoryName = pick(record, [
        "subcategory",
        "subcategoria",
        "sub_category",
      ]);
      const source = pick(record, ["source", "origen", "fuente"]);
      const accountingDateValue = pick(record, [
        "accountingdate",
        "accounting_date",
        "fecha contable",
        "fechacontable",
      ]);
      const rawDescription = pick(record, [
        "rawdescription",
        "raw_description",
        "descripcionoriginal",
        "detalleoriginal",
      ]);
      const reviewedValue = pick(record, ["reviewed", "revisado"]);

      if (!date || !amount || !business || !reason || !subcategoryName) {
        throw new Error(
          "Missing one of required columns: date, amount, business, reason, subcategory",
        );
      }

      const subcategory = subcategoryMap.get(normalizeKey(subcategoryName));

      if (!subcategory) {
        throw new Error(`Unknown subcategory: ${subcategoryName}`);
      }

      const rawDate = parseDateInput(date);
      const accountingDate =
        accountingDateValue === ""
          ? rawDate
          : parseDateInput(accountingDateValue);
      const normalizedSource = source === "" ? "MANUAL" : source.toUpperCase();
      const duplicateKey = buildDuplicateKey({
        amount,
        business,
        date: rawDate,
        rawDescription,
        reason,
        source: normalizedSource,
      });

      if (knownDuplicateKeys.has(duplicateKey)) {
        throw new Error(
          "Possible duplicate detected using raw date, amount, business, reason, source and raw description",
        );
      }

      await prisma.movement.create({
        data: {
          date: rawDate,
          accountingDate,
          amount,
          business,
          reason,
          source: normalizedSource,
          rawDescription: rawDescription || null,
          reviewed:
            reviewedValue === "" ? false : parseBoolean(reviewedValue),
          subcategoryId: subcategory.id,
        },
      });

      knownDuplicateKeys.add(duplicateKey);
      inserted += 1;
    } catch (error) {
      errors.push({
        row: record.__row,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  console.log(
    JSON.stringify(
      {
        file: path.basename(filePath),
        inserted,
        failed: errors.length,
        errors,
      },
      null,
      2,
    ),
  );
});
