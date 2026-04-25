import { parseArgs, prisma, requireArg, withDatabase } from "./_common.mjs";

const args = parseArgs(process.argv.slice(2));
const id = requireArg(args, "id");

await withDatabase(async () => {
  const movement = await prisma.movement.delete({
    where: { id },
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
