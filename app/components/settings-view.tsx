"use client";

import { startTransition, useMemo, useState } from "react";
import DeleteOutlineRounded from "@mui/icons-material/DeleteOutlineRounded";
import SaveRounded from "@mui/icons-material/SaveRounded";
import SettingsSuggestRounded from "@mui/icons-material/SettingsSuggestRounded";
import SwapHorizRounded from "@mui/icons-material/SwapHorizRounded";
import {
  Alert,
  Box,
  Button,
  Chip,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  deleteCategory,
  deleteSubcategory,
  moveCategorySubcategories,
  moveSubcategoryMovements,
  renameCategory,
  renameSubcategory,
  updateCategoryBudget,
} from "@/app/actions";

export type SettingsCategory = {
  id: string;
  name: string;
  kind: "INCOME" | "EXPENSE" | "UNCHARGEABLE";
  budget: number | null;
  movementCount: number;
  subcategories: SettingsSubcategory[];
};

export type SettingsSubcategory = {
  id: string;
  name: string;
  movementCount: number;
  categoryId: string;
  categoryName: string;
};

function getKindLabel(kind: SettingsCategory["kind"]) {
  switch (kind) {
    case "INCOME":
      return "Ingreso";
    case "EXPENSE":
      return "Gasto";
    case "UNCHARGEABLE":
      return "No imputable";
    default:
      return kind;
  }
}

export function SettingsView({ categories }: { categories: SettingsCategory[] }) {
  const [message, setMessage] = useState<string | null>(null);

  const allSubcategories = useMemo(
    () => categories.flatMap((category) => category.subcategories),
    [categories],
  );

  return (
    <Stack spacing={2.5}>
      <Box>
        <Typography
          sx={{
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
          }}
        >
          Administración
        </Typography>
        <Typography
          sx={{
            mt: 0.5,
            fontSize: { xs: 30, md: 40 },
            fontWeight: 800,
            letterSpacing: "-0.05em",
          }}
        >
          Configuración
        </Typography>
      </Box>

      {message ? (
        <Alert onClose={() => setMessage(null)} severity="info">
          {message}
        </Alert>
      ) : null}

      <Stack spacing={2}>
        {categories.map((category) => (
          <CategoryCard
            allCategories={categories}
            allSubcategories={allSubcategories}
            category={category}
            key={category.id}
            onMessage={setMessage}
          />
        ))}
      </Stack>
    </Stack>
  );
}

function CategoryCard({
  allCategories,
  allSubcategories,
  category,
  onMessage,
}: {
  allCategories: SettingsCategory[];
  allSubcategories: SettingsSubcategory[];
  category: SettingsCategory;
  onMessage: (value: string | null) => void;
}) {
  const [name, setName] = useState(category.name);
  const [budget, setBudget] = useState(
    category.budget == null ? "" : String(category.budget),
  );
  const [targetCategoryId, setTargetCategoryId] = useState("");

  return (
    <Paper sx={{ p: 2.25 }}>
      <Stack spacing={2}>
        <Stack
          direction={{ xs: "column", lg: "row" }}
          spacing={1.5}
          sx={{ alignItems: { lg: "center" }, justifyContent: "space-between" }}
        >
          <Box>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap" }}>
              <Typography sx={{ fontSize: 20, fontWeight: 800 }}>{category.name}</Typography>
              <Chip label={getKindLabel(category.kind)} size="small" variant="outlined" />
              <Chip
                label={`${category.movementCount} movimientos`}
                size="small"
                variant="outlined"
              />
            </Stack>
            <Typography color="text.secondary" sx={{ fontSize: 13, mt: 0.75 }}>
              {category.subcategories.length} subcategorías
            </Typography>
          </Box>

          <Stack direction={{ xs: "column", md: "row" }} spacing={1} sx={{ minWidth: { lg: 580 } }}>
            <TextField
              label="Renombrar categoría"
              size="small"
              value={name}
              onChange={(event) => setName(event.target.value)}
              sx={{ minWidth: 220 }}
            />
            <Tooltip title="Guardar nombre">
              <IconButton
                onClick={() => {
                  startTransition(async () => {
                    const result = await renameCategory({
                      categoryId: category.id,
                      name,
                    });
                    onMessage(result.ok ? "Categoría actualizada." : result.error);
                  });
                }}
              >
                <SaveRounded />
              </IconButton>
            </Tooltip>
            <TextField
              label="Budget"
              size="small"
              value={budget}
              onChange={(event) => setBudget(event.target.value)}
              sx={{ minWidth: 140 }}
            />
            <Tooltip title="Guardar budget">
              <IconButton
                onClick={() => {
                  startTransition(async () => {
                    const result = await updateCategoryBudget({
                      categoryId: category.id,
                      budget,
                    });
                    onMessage(result.ok ? "Budget actualizado." : result.error);
                  });
                }}
              >
                <SaveRounded />
              </IconButton>
            </Tooltip>
            <FormControl size="small" sx={{ minWidth: 220 }}>
              <InputLabel>Mover subcategorías a</InputLabel>
              <Select
                label="Mover subcategorías a"
                value={targetCategoryId}
                onChange={(event) => setTargetCategoryId(event.target.value)}
              >
                {allCategories
                  .filter((item) => item.id !== category.id)
                  .map((item) => (
                    <MenuItem key={item.id} value={item.id}>
                      {item.name}
                    </MenuItem>
                  ))}
              </Select>
            </FormControl>
            <Button
              startIcon={<SwapHorizRounded />}
              variant="outlined"
              onClick={() => {
                startTransition(async () => {
                  const result = await moveCategorySubcategories({
                    categoryId: category.id,
                    targetCategoryId,
                  });
                  onMessage(
                    result.ok ? "Subcategorías movidas." : result.error,
                  );
                });
              }}
            >
              Mover
            </Button>
            <Tooltip title="Eliminar categoría">
              <span>
                <IconButton
                  color="error"
                  disabled={category.movementCount > 0}
                  onClick={() => {
                    startTransition(async () => {
                      const result = await deleteCategory({ categoryId: category.id });
                      onMessage(
                        result.ok
                          ? "Categoría eliminada."
                          : result.error,
                      );
                    });
                  }}
                >
                  <DeleteOutlineRounded />
                </IconButton>
              </span>
            </Tooltip>
          </Stack>
        </Stack>

        <Stack spacing={1.25}>
          {category.subcategories.map((subcategory) => (
            <SubcategoryRow
              allSubcategories={allSubcategories}
              key={subcategory.id}
              onMessage={onMessage}
              subcategory={subcategory}
            />
          ))}
        </Stack>
      </Stack>
    </Paper>
  );
}

function SubcategoryRow({
  allSubcategories,
  onMessage,
  subcategory,
}: {
  allSubcategories: SettingsSubcategory[];
  onMessage: (value: string | null) => void;
  subcategory: SettingsSubcategory;
}) {
  const [name, setName] = useState(subcategory.name);
  const [targetSubcategoryId, setTargetSubcategoryId] = useState("");

  return (
    <Paper
      sx={{
        p: 1.5,
        bgcolor: "rgba(255,255,255,0.02)",
        border: "1px solid",
        borderColor: "divider",
      }}
      variant="outlined"
    >
      <Stack spacing={1.25}>
        <Stack
          direction={{ xs: "column", lg: "row" }}
          spacing={1}
          sx={{ alignItems: { lg: "center" }, justifyContent: "space-between" }}
        >
          <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap" }}>
            <SettingsSuggestRounded sx={{ fontSize: 18 }} />
            <Typography sx={{ fontSize: 15, fontWeight: 700 }}>
              {subcategory.name}
            </Typography>
            <Chip
              label={`${subcategory.movementCount} movimientos`}
              size="small"
              variant="outlined"
            />
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={1}>
            <TextField
              label="Renombrar subcategoría"
              size="small"
              value={name}
              onChange={(event) => setName(event.target.value)}
              sx={{ minWidth: 220 }}
            />
            <Tooltip title="Guardar nombre">
              <IconButton
                onClick={() => {
                  startTransition(async () => {
                    const result = await renameSubcategory({
                      subcategoryId: subcategory.id,
                      name,
                    });
                    onMessage(
                      result.ok ? "Subcategoría actualizada." : result.error,
                    );
                  });
                }}
              >
                <SaveRounded />
              </IconButton>
            </Tooltip>
            <Tooltip title="Eliminar subcategoría">
              <span>
                <IconButton
                  color="error"
                  disabled={subcategory.movementCount > 0}
                  onClick={() => {
                    startTransition(async () => {
                      const result = await deleteSubcategory({
                        subcategoryId: subcategory.id,
                      });
                      onMessage(
                        result.ok
                          ? "Subcategoría eliminada."
                          : result.error,
                      );
                    });
                  }}
                >
                  <DeleteOutlineRounded />
                </IconButton>
              </span>
            </Tooltip>
          </Stack>
        </Stack>

        <Stack direction={{ xs: "column", md: "row" }} spacing={1}>
          <FormControl size="small" sx={{ minWidth: 260 }}>
            <InputLabel>Enviar todas a</InputLabel>
            <Select
              label="Enviar todas a"
              value={targetSubcategoryId}
              onChange={(event) => setTargetSubcategoryId(event.target.value)}
            >
              {allSubcategories
                .filter((item) => item.id !== subcategory.id)
                .map((item) => (
                  <MenuItem key={item.id} value={item.id}>
                    {item.categoryName} / {item.name}
                  </MenuItem>
                ))}
            </Select>
          </FormControl>
          <Button
            startIcon={<SwapHorizRounded />}
            variant="contained"
            onClick={() => {
              startTransition(async () => {
                const result = await moveSubcategoryMovements({
                  subcategoryId: subcategory.id,
                  targetSubcategoryId,
                });
                onMessage(
                  result.ok ? "Movimientos reasignados." : result.error,
                );
              });
            }}
          >
            Enviar todas
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
}
