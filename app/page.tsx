import { MovementsTable } from "@/app/components/movements-table";
import { prisma } from "@/lib/prisma";

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("es-CL", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(value);
}

function formatCurrency(value: string) {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(Number(value));
}

export default async function Home() {
  const [categories, movements, summary] = await Promise.all([
    prisma.category.findMany({
      orderBy: [{ kind: "asc" }, { name: "asc" }],
      include: {
        _count: {
          select: {
            subcategories: true,
          },
        },
        subcategories: {
          orderBy: { name: "asc" },
          include: {
            _count: {
              select: {
                movements: true,
              },
            },
          },
        },
      },
    }),
    prisma.movement.findMany({
      orderBy: [{ accountingDate: "desc" }, { date: "desc" }, { createdAt: "desc" }],
      include: {
        subcategory: {
          include: {
            category: true,
          },
        },
      },
    }),
    prisma.movement.groupBy({
      by: ["source"],
      _count: true,
    }),
  ]);

  const categoryOptions = categories.map((category) => ({
    id: category.id,
    name: category.name,
    subcategories: category.subcategories.map((subcategory) => ({
      id: subcategory.id,
      name: subcategory.name,
    })),
  }));

  const settingsCategories = categories.map((category) => ({
    id: category.id,
    budget:
      category.budget == null
        ? null
        : Number(category.budget),
    kind: category.kind,
    movementCount: category.subcategories.reduce(
      (total, subcategory) => total + subcategory._count.movements,
      0,
    ),
    name: category.name,
    subcategories: category.subcategories.map((subcategory) => ({
      id: subcategory.id,
      name: subcategory.name,
      movementCount: subcategory._count.movements,
      categoryId: category.id,
      categoryName: category.name,
    })),
  }));

  const movementRows = movements.map((movement) => ({
    id: movement.id,
    date: movement.date.toISOString(),
    dateLabel: formatDate(movement.date),
    accountingDate: movement.accountingDate.toISOString(),
    accountingDateLabel: formatDate(movement.accountingDate),
    amountValue: Number(movement.amount),
    amountLabel: formatCurrency(movement.amount.toString()),
    business: movement.business,
    reason: movement.reason,
    source: movement.source,
    rawDescription: movement.rawDescription,
    reviewed: movement.reviewed,
    categoryName: movement.subcategory.category.name,
    categoryKind: movement.subcategory.category.kind,
    categoryBudget:
      movement.subcategory.category.budget == null
        ? null
        : Number(movement.subcategory.category.budget),
    subcategoryName: movement.subcategory.name,
    categoryId: movement.subcategory.category.id,
    subcategoryId: movement.subcategory.id,
  }));

  const sourceCounts = Object.fromEntries(
    summary.map((item) => [item.source, item._count]),
  );

  const dashboardSummary = {
    total: movements.length,
    bank: sourceCounts.BANK ?? 0,
    creditCard: sourceCounts.CREDIT_CARD ?? 0,
    reviewed: movements.filter((movement) => movement.reviewed).length,
  };

  return (
    <MovementsTable
      categories={categoryOptions}
      movements={movementRows}
      settingsCategories={settingsCategories}
      summary={dashboardSummary}
    />
  );
}
