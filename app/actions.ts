"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

function parseActionDate(value: string) {
  return new Date(`${value}T00:00:00Z`);
}

type ActionResult =
  | { ok: true }
  | { ok: false; error: string };

function getActionErrorMessage(error: unknown, fallback: string) {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  ) {
    return "Ya existe otro registro con ese nombre.";
  }

  return error instanceof Error ? error.message : fallback;
}

export async function updateMovementSubcategory(input: {
  movementId: string;
  subcategoryId: string;
}) {
  await prisma.movement.update({
    where: { id: input.movementId },
    data: { subcategoryId: input.subcategoryId },
  });

  revalidatePath("/");
}

export async function updateMovementReviewed(input: {
  movementId: string;
  reviewed: boolean;
}) {
  await prisma.movement.update({
    where: { id: input.movementId },
    data: { reviewed: input.reviewed },
  });

  revalidatePath("/");
}

export async function updateMovementAccountingDate(input: {
  movementId: string;
  accountingDate: string;
}) {
  await prisma.movement.update({
    where: { id: input.movementId },
    data: { accountingDate: parseActionDate(input.accountingDate) },
  });

  revalidatePath("/");
}

export async function renameCategory(input: {
  categoryId: string;
  name: string;
}): Promise<ActionResult> {
  if (input.name.trim() === "") {
    return { ok: false, error: "El nombre no puede estar vacío." };
  }

  try {
    await prisma.category.update({
      where: { id: input.categoryId },
      data: { name: input.name.trim() },
    });

    revalidatePath("/");
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: getActionErrorMessage(error, "No se pudo renombrar la categoria."),
    };
  }
}

export async function updateCategoryBudget(input: {
  categoryId: string;
  budget: string;
}): Promise<ActionResult> {
  const normalizedBudget = input.budget.trim().replace(",", ".");

  if (normalizedBudget !== "" && Number.isNaN(Number(normalizedBudget))) {
    return { ok: false, error: "El budget debe ser un número válido." };
  }

  try {
    await prisma.category.update({
      where: { id: input.categoryId },
      data: {
        budget: normalizedBudget === "" ? null : normalizedBudget,
      },
    });

    revalidatePath("/");
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: getActionErrorMessage(error, "No se pudo actualizar el budget."),
    };
  }
}

export async function deleteCategory(input: {
  categoryId: string;
}): Promise<ActionResult> {
  try {
    const movementCount = await prisma.movement.count({
      where: {
        subcategory: {
          categoryId: input.categoryId,
        },
      },
    });

    if (movementCount > 0) {
      return {
        ok: false,
        error: "No puedes eliminar una categoria que tiene movimientos asociados.",
      };
    }

    await prisma.category.delete({
      where: { id: input.categoryId },
    });

    revalidatePath("/");
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: getActionErrorMessage(error, "No se pudo eliminar la categoria."),
    };
  }
}

export async function moveCategorySubcategories(input: {
  categoryId: string;
  targetCategoryId: string;
}): Promise<ActionResult> {
  if (!input.targetCategoryId) {
    return { ok: false, error: "Debes elegir una categoria de destino." };
  }

  if (input.categoryId === input.targetCategoryId) {
    return { ok: false, error: "Debes elegir otra categoria de destino." };
  }

  try {
    await prisma.$transaction(async (tx) => {
      const sourceSubcategories = await tx.subcategory.findMany({
        where: { categoryId: input.categoryId },
        orderBy: { createdAt: "asc" },
      });

      for (const sourceSubcategory of sourceSubcategories) {
        const targetSubcategory = await tx.subcategory.findUnique({
          where: {
            categoryId_name: {
              categoryId: input.targetCategoryId,
              name: sourceSubcategory.name,
            },
          },
        });

        if (targetSubcategory) {
          await tx.movement.updateMany({
            where: { subcategoryId: sourceSubcategory.id },
            data: { subcategoryId: targetSubcategory.id },
          });

          await tx.subcategory.delete({
            where: { id: sourceSubcategory.id },
          });
          continue;
        }

        await tx.subcategory.update({
          where: { id: sourceSubcategory.id },
          data: { categoryId: input.targetCategoryId },
        });
      }
    });

    revalidatePath("/");
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: getActionErrorMessage(
        error,
        "No se pudieron mover las subcategorias.",
      ),
    };
  }
}

export async function renameSubcategory(input: {
  subcategoryId: string;
  name: string;
}): Promise<ActionResult> {
  if (input.name.trim() === "") {
    return { ok: false, error: "El nombre no puede estar vacío." };
  }

  try {
    await prisma.subcategory.update({
      where: { id: input.subcategoryId },
      data: { name: input.name.trim() },
    });

    revalidatePath("/");
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: getActionErrorMessage(
        error,
        "No se pudo renombrar la subcategoria.",
      ),
    };
  }
}

export async function deleteSubcategory(input: {
  subcategoryId: string;
}): Promise<ActionResult> {
  try {
    const movementCount = await prisma.movement.count({
      where: { subcategoryId: input.subcategoryId },
    });

    if (movementCount > 0) {
      return {
        ok: false,
        error: "No puedes eliminar una subcategoria que tiene movimientos asociados.",
      };
    }

    await prisma.subcategory.delete({
      where: { id: input.subcategoryId },
    });

    revalidatePath("/");
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: getActionErrorMessage(error, "No se pudo eliminar la subcategoria."),
    };
  }
}

export async function moveSubcategoryMovements(input: {
  subcategoryId: string;
  targetSubcategoryId: string;
}): Promise<ActionResult> {
  if (!input.targetSubcategoryId) {
    return { ok: false, error: "Debes elegir una subcategoria de destino." };
  }

  if (input.subcategoryId === input.targetSubcategoryId) {
    return { ok: false, error: "Debes elegir otra subcategoria de destino." };
  }

  try {
    await prisma.movement.updateMany({
      where: { subcategoryId: input.subcategoryId },
      data: { subcategoryId: input.targetSubcategoryId },
    });

    revalidatePath("/");
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: getActionErrorMessage(
        error,
        "No se pudieron mover los movimientos.",
      ),
    };
  }
}
