"use client";

import { startTransition, useMemo, useState } from "react";
import SearchRounded from "@mui/icons-material/SearchRounded";
import {
  Box,
  Chip,
  FormControl,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import {
  DataGrid,
  GridColDef,
  GridRenderCellParams,
} from "@mui/x-data-grid";
import { AppShell } from "@/app/components/app-shell";
import { ClassificationEditor } from "@/app/components/classification-editor";
import type {
  CategoryOption,
  MovementRow,
} from "@/app/components/classification-editor";
import { DashboardView } from "@/app/components/dashboard-view";
import { ReviewCard } from "@/app/components/review-card";
import {
  SettingsCategory,
  SettingsView,
} from "@/app/components/settings-view";
import {
  updateMovementAccountingDate,
  updateMovementReviewed,
} from "@/app/actions";

type Props = {
  categories: CategoryOption[];
  movements: MovementRow[];
  settingsCategories: SettingsCategory[];
  summary: {
    total: number;
    bank: number;
    creditCard: number;
    reviewed: number;
  };
};

type FilterValue = "ALL" | "BANK" | "CREDIT_CARD" | "MANUAL";
type ReviewFilter = "ALL" | "REVIEWED" | "PENDING";
type ViewMode = "dashboard" | "movements" | "review" | "settings";

function MovementsFilters({
  query,
  reviewFilter,
  setQuery,
  setReviewFilter,
  setSourceFilter,
  sourceFilter,
}: {
  query: string;
  reviewFilter: ReviewFilter;
  setQuery: (value: string) => void;
  setReviewFilter: (value: ReviewFilter) => void;
  setSourceFilter: (value: FilterValue) => void;
  sourceFilter: FilterValue;
}) {
  return (
    <Paper sx={{ p: 1.5 }}>
      <Stack
        direction={{ xs: "column", lg: "row" }}
        spacing={2}
        sx={{ alignItems: { lg: "center" }, justifyContent: "space-between" }}
      >
        <Box>
          <Typography sx={{ fontSize: 15, fontWeight: 700 }}>
            Filtros
          </Typography>
          <Typography color="text.secondary" sx={{ fontSize: 13, mt: 0.5 }}>
            Búsqueda, fuente y estado de revisión.
          </Typography>
        </Box>

        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={1.25}
          sx={{
            width: { xs: "100%", lg: "auto" },
            flexWrap: "wrap",
            rowGap: 1,
          }}
        >
          <TextField
            placeholder="Buscar comercio o descripción"
            size="small"
            sx={{ width: { xs: "100%", md: 340 } }}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRounded fontSize="small" />
                  </InputAdornment>
                ),
              },
            }}
          />
          <FormControl size="small" sx={{ minWidth: { xs: "100%", md: 150 } }}>
            <InputLabel>Fuente</InputLabel>
            <Select
              label="Fuente"
              value={sourceFilter}
              onChange={(event) => setSourceFilter(event.target.value as FilterValue)}
            >
              <MenuItem value="ALL">Todas</MenuItem>
              <MenuItem value="BANK">Cuenta</MenuItem>
              <MenuItem value="CREDIT_CARD">Tarjeta</MenuItem>
              <MenuItem value="MANUAL">Manual</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: { xs: "100%", md: 170 } }}>
            <InputLabel>Revisión</InputLabel>
            <Select
              label="Revisión"
              value={reviewFilter}
              onChange={(event) => setReviewFilter(event.target.value as ReviewFilter)}
            >
              <MenuItem value="ALL">Todos</MenuItem>
              <MenuItem value="PENDING">No revisados</MenuItem>
              <MenuItem value="REVIEWED">Revisados</MenuItem>
            </Select>
          </FormControl>
        </Stack>
      </Stack>
    </Paper>
  );
}

export function MovementsTable({
  categories,
  movements,
  settingsCategories,
  summary,
}: Props) {
  const [query, setQuery] = useState("");
  const [sourceFilter, setSourceFilter] = useState<FilterValue>("ALL");
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>("ALL");
  const [viewMode, setViewMode] = useState<ViewMode>("dashboard");

  const filteredMovements = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return movements.filter((movement) => {
      const matchesQuery =
        normalizedQuery === "" ||
        movement.business.toLowerCase().includes(normalizedQuery) ||
        movement.reason.toLowerCase().includes(normalizedQuery) ||
        movement.rawDescription?.toLowerCase().includes(normalizedQuery);

      const matchesSource =
        sourceFilter === "ALL" || movement.source === sourceFilter;

      const matchesReview =
        reviewFilter === "ALL" ||
        (reviewFilter === "REVIEWED" && movement.reviewed) ||
        (reviewFilter === "PENDING" && !movement.reviewed);

      return matchesQuery && matchesSource && matchesReview;
    });
  }, [movements, query, reviewFilter, sourceFilter]);

  const reviewQueue = filteredMovements.filter((movement) => !movement.reviewed);
  const activeReviewMovement = reviewQueue[0] ?? null;

  const columns = useMemo<GridColDef<MovementRow>[]>(
    () => [
      {
        field: "accountingDateLabel",
        headerName: "Accounting date",
        width: 168,
        sortable: false,
        renderCell: (params: GridRenderCellParams<MovementRow>) => (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              height: "100%",
              width: "100%",
            }}
          >
            <TextField
              size="small"
              type="date"
              value={params.row.accountingDate.slice(0, 10)}
              onChange={(event) => {
                startTransition(async () => {
                  await updateMovementAccountingDate({
                    movementId: params.row.id,
                    accountingDate: event.target.value,
                  });
                });
              }}
              sx={{ width: 150 }}
            />
          </Box>
        ),
      },
      {
        field: "business",
        headerName: "Movimiento",
        minWidth: 300,
        flex: 1.2,
        sortable: false,
        renderCell: (params: GridRenderCellParams<MovementRow>) => (
          <Box sx={{ py: 1 }}>
            <Typography sx={{ fontSize: 14, fontWeight: 600 }}>
              {params.row.business}
            </Typography>
            <Typography color="text.secondary" sx={{ fontSize: 13, mt: 0.25 }}>
              {params.row.reason}
            </Typography>
            {params.row.rawDescription ? (
              <Typography
                color="text.secondary"
                sx={{ fontSize: 11, mt: 0.5 }}
              >
                {params.row.rawDescription}
              </Typography>
            ) : null}
          </Box>
        ),
      },
      {
        field: "source",
        headerName: "Fuente",
        width: 138,
        renderCell: (params: GridRenderCellParams<MovementRow>) => (
          <Chip label={params.row.source} size="small" variant="outlined" />
        ),
      },
      {
        field: "amountLabel",
        headerName: "Monto",
        width: 142,
      },
      {
        field: "classification",
        headerName: "Clasificación",
        width: 360,
        sortable: false,
        renderCell: (params: GridRenderCellParams<MovementRow>) => (
          <Box
            sx={{
              width: "100%",
              minWidth: 0,
              height: "100%",
              display: "flex",
              alignItems: "center",
            }}
          >
            <ClassificationEditor
              categories={categories}
              dense
              movement={params.row}
            />
          </Box>
        ),
      },
      {
        field: "reviewed",
        headerName: "Revisado",
        width: 122,
        sortable: false,
        renderCell: (params: GridRenderCellParams<MovementRow>) => (
          <Switch
            checked={params.row.reviewed}
            onChange={(event) => {
              startTransition(async () => {
                await updateMovementReviewed({
                  movementId: params.row.id,
                  reviewed: event.target.checked,
                });
              });
            }}
          />
        ),
      },
    ],
    [categories],
  );

  return (
    <AppShell
      onViewChange={setViewMode}
      summaryLabel={`${summary.reviewed}/${summary.total} revisados`}
      viewMode={viewMode}
    >
      <Stack spacing={2}>
        <Box>
          <Typography
            sx={{
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
            }}
          >
            {viewMode === "dashboard"
              ? "Vista general"
              : viewMode === "movements"
                ? "Explorador"
                : viewMode === "review"
                  ? "Cola de revisión"
                  : "Configuración"}
          </Typography>
          <Typography
            sx={{
              mt: 0.5,
              fontSize: { xs: 30, md: 40 },
              fontWeight: 800,
              letterSpacing: "-0.05em",
            }}
          >
            {viewMode === "dashboard"
              ? "Dashboard"
              : viewMode === "movements"
                ? "Movimientos"
                : viewMode === "review"
                  ? "Revision"
                  : "Configuración"}
          </Typography>
        </Box>

        {viewMode === "dashboard" ? (
          <DashboardView movements={movements} />
        ) : viewMode === "movements" ? (
          <>
            <MovementsFilters
              query={query}
              reviewFilter={reviewFilter}
              setQuery={setQuery}
              setReviewFilter={setReviewFilter}
              setSourceFilter={setSourceFilter}
              sourceFilter={sourceFilter}
            />

            <Paper sx={{ height: "calc(100vh - 240px)", minHeight: 480, p: 0 }}>
              <DataGrid
                columns={columns}
                disableColumnMenu
                disableRowSelectionOnClick
                pageSizeOptions={[25, 50, 100]}
                rows={filteredMovements}
                rowHeight={82}
                sx={{
                  border: 0,
                  "& .MuiDataGrid-columnHeaders": {
                    borderBottom: "1px solid",
                    borderColor: "divider",
                  },
                  "& .MuiDataGrid-cell": {
                    borderBottom: "1px solid",
                    borderColor: "divider",
                    alignItems: "center",
                    overflow: "hidden",
                  },
                  "& .MuiDataGrid-footerContainer": {
                    borderTop: "1px solid",
                    borderColor: "divider",
                  },
                }}
              />
            </Paper>
          </>
        ) : viewMode === "settings" ? (
          <SettingsView categories={settingsCategories} />
        ) : (
          <ReviewCard
            categories={categories}
            movement={activeReviewMovement}
            remaining={reviewQueue.length}
            total={filteredMovements.length}
          />
        )}
      </Stack>
    </AppShell>
  );
}
