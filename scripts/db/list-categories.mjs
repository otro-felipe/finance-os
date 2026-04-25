import { prisma, withDatabase } from "./_common.mjs";

await withDatabase(async () => {
  const categories = await prisma.category.findMany({
    orderBy: [{ kind: "asc" }, { name: "asc" }],
    include: {
      subcategories: {
        orderBy: { name: "asc" },
      },
    },
  });

  console.log(JSON.stringify(categories, null, 2));
});
