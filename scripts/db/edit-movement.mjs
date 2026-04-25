import {
  parseArgs,
  parseBoolean,
  parseDateInput,
  prisma,
  requireArg,
  withDatabase,
} from "./_common.mjs";

const args = parseArgs(process.argv.slice(2));
const id = requireArg(args, "id");

await withDatabase(async () => {
  const updates = {};

  if (args.date) {
    updates.date = parseDateInput(args.date);
  }

  if (args["accounting-date"]) {
    updates.accountingDate = parseDateInput(args["accounting-date"]);
  }

  if (args.amount) {
    updates.amount = args.amount;
  }

  if (args.business) {
    updates.business = args.business;
  }

  if (args.reason) {
    updates.reason = args.reason;
  }

  if (args.source) {
    updates.source = args.source.toUpperCase();
  }

  if (args["raw-description"]) {
    updates.rawDescription = args["raw-description"];
  }

  if (args.reviewed !== undefined) {
    updates.reviewed = parseBoolean(args.reviewed);
  }

  if (args.subcategory) {
    const subcategory = await prisma.subcategory.findFirst({
      where: { name: args.subcategory },
      orderBy: { createdAt: "asc" },
    });

    if (!subcategory) {
      throw new Error(`Subcategory not found: ${args.subcategory}`);
    }

    updates.subcategoryId = subcategory.id;
  }

  if (Object.keys(updates).length === 0) {
    throw new Error("No fields to update");
  }

  const movement = await prisma.movement.update({
    where: { id },
    data: updates,
    include: {
      subcategory: {
        include: {
          category: true,
        },
      },
    },
  });

  console.log(JSON.stringify(movement, null, 2));
});
