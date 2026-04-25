import { parseArgs, prisma, withDatabase } from "./_common.mjs";

const args = parseArgs(process.argv.slice(2));
const limit = Number(args.limit ?? 50);
const reviewed =
  args.reviewed === undefined ? undefined : args.reviewed === "true";

await withDatabase(async () => {
  const movements = await prisma.movement.findMany({
    where: {
      ...(reviewed === undefined ? {} : { reviewed }),
      ...(args.subcategory ? { subcategory: { name: args.subcategory } } : {}),
      ...(args.category
        ? { subcategory: { category: { name: args.category } } }
        : {}),
    },
    orderBy: [{ accountingDate: "desc" }, { date: "desc" }, { createdAt: "desc" }],
    take: limit,
    include: {
      subcategory: {
        include: {
          category: true,
        },
      },
    },
  });

  console.log(JSON.stringify(movements, null, 2));
});
