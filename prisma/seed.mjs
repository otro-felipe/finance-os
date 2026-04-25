import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const categories = [
  {
    name: "Income",
    kind: "INCOME",
    budget: null,
    subcategories: ["Sueldo", "Bono", "Devolucion", "Reembolso", "Retiro ahorro"],
  },
  {
    name: "Esencial fijo",
    kind: "EXPENSE",
    budget: "900000",
    subcategories: [
      "Arriendo",
      "Gastos comunes",
      "Internet y telefono",
      "Luz",
      "Banco y mantenciones",
      "Supermercado",
    ],
  },
  {
    name: "Ahorro",
    kind: "EXPENSE",
    budget: "700000",
    subcategories: [
      "Fondo de emergencia",
      "Ahorro corto plazo",
      "Inversion",
      "Meta grande",
    ],
  },
  {
    name: "Esencial variable",
    kind: "EXPENSE",
    budget: "650000",
    subcategories: [
      "Minimarket",
      "Transporte",
      "Bencina",
      "Farmacia",
      "Mascota",
      "Hogar basico",
    ],
  },
  {
    name: "No esencial",
    kind: "EXPENSE",
    budget: "300000",
    subcategories: [
      "Delivery",
      "Restaurantes",
      "Cafe",
      "Salidas",
      "Entretencion",
      "Mascota",
      "Ropa",
      "Compras",
    ],
  },
  {
    name: "Suscripciones",
    kind: "EXPENSE",
    budget: "100000",
    subcategories: ["Streaming", "Herramientas", "Apps", "Membresias"],
  },
  {
    name: "Extraordinario",
    kind: "EXPENSE",
    budget: "200000",
    subcategories: [
      "Salud mayor",
      "Viajes",
      "Tramites",
      "Regalos",
      "Emergencias",
      "Reparaciones",
    ],
  },
  {
    name: "No cobrable",
    kind: "UNCHARGEABLE",
    budget: null,
    subcategories: [
      "Transferencia interna",
      "Ajuste",
      "Movimiento entre cuentas",
      "Dinero por rendir",
    ],
  },
];

async function main() {
  for (const categoryData of categories) {
    const category = await prisma.category.upsert({
      where: {
        name_kind: {
          name: categoryData.name,
          kind: categoryData.kind,
        },
      },
      update: {
        budget: categoryData.budget,
      },
      create: {
        name: categoryData.name,
        kind: categoryData.kind,
        budget: categoryData.budget,
      },
    });

    for (const subcategoryName of categoryData.subcategories) {
      await prisma.subcategory.upsert({
        where: {
          categoryId_name: {
            categoryId: category.id,
            name: subcategoryName,
          },
        },
        update: {},
        create: {
          name: subcategoryName,
          categoryId: category.id,
        },
      });
    }
  }

  const categoryCount = await prisma.category.count();
  const subcategoryCount = await prisma.subcategory.count();

  console.log(
    `Seed complete: ${categoryCount} categories, ${subcategoryCount} subcategories.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
