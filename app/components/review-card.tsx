"use client";

import { startTransition } from "react";
import CalendarTodayRounded from "@mui/icons-material/CalendarTodayRounded";
import DoneRounded from "@mui/icons-material/DoneRounded";
import WalletRounded from "@mui/icons-material/WalletRounded";
import { alpha } from "@mui/material/styles";
import { Box, Button, Paper, Stack, Typography } from "@mui/material";
import { updateMovementReviewed } from "@/app/actions";
import {
  CategoryOption,
  ClassificationEditor,
  MovementRow,
} from "@/app/components/classification-editor";

function getSourceLabel(source: string) {
  switch (source) {
    case "BANK":
      return "Cuenta corriente";
    case "CREDIT_CARD":
      return "Tarjeta";
    case "MANUAL":
      return "Manual";
    default:
      return source;
  }
}

export function ReviewCard({
  categories,
  movement,
  remaining,
  total,
}: {
  categories: CategoryOption[];
  movement: MovementRow | null;
  remaining: number;
  total: number;
}) {
  if (!movement) {
    return (
      <Paper sx={{ p: 4 }}>
        <Typography variant="h5">No hay movimientos para revisar.</Typography>
        <Typography color="text.secondary" sx={{ mt: 1 }}>
          Prueba con otro filtro o vuelve al dashboard.
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper
      sx={{
        maxWidth: 980,
        p: { xs: 2, md: 3 },
        borderRadius: 2,
        border: "1px solid",
        borderColor: "divider",
      }}
    >
      <Stack spacing={3}>
        <Stack spacing={1.5}>
          <Stack
            direction="row"
            spacing={2}
            sx={{ alignItems: "flex-start", justifyContent: "space-between" }}
          >
            <Box />
            <Typography
              color="text.secondary"
              sx={{ fontSize: 13, fontWeight: 700 }}
            >
              {total - remaining + 1}/{total}
            </Typography>
          </Stack>

          <Typography
            sx={{
              fontSize: { xs: 34, md: 44 },
              fontWeight: 800,
              letterSpacing: "-0.06em",
              lineHeight: 0.95,
            }}
          >
            {movement.amountLabel}
          </Typography>

          <Typography
            sx={{
              fontSize: { xs: 24, md: 30 },
              fontWeight: 700,
              letterSpacing: "-0.04em",
              lineHeight: 1,
            }}
          >
            {movement.rawDescription ?? movement.business}
          </Typography>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            sx={{ color: "text.secondary" }}
          >
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <CalendarTodayRounded sx={{ fontSize: 16 }} />
              <Typography sx={{ fontSize: 14 }}>
                {movement.accountingDateLabel}
              </Typography>
            </Stack>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <WalletRounded sx={{ fontSize: 17 }} />
              <Typography sx={{ fontSize: 14 }}>
                {getSourceLabel(movement.source)}
              </Typography>
            </Stack>
          </Stack>
        </Stack>

        <Stack spacing={1}>
          <Typography
            color="text.secondary"
            sx={{
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            Fechas
          </Typography>
          <Box
            sx={{
              px: 1.75,
              py: 1.5,
              borderRadius: 1.5,
              bgcolor: (theme) => alpha(theme.palette.common.white, 0.03),
              border: "1px solid",
              borderColor: "divider",
            }}
          >
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <Typography sx={{ fontSize: 14 }}>
                Raw date: {movement.dateLabel}
              </Typography>
              <Typography sx={{ fontSize: 14 }}>
                Accounting date: {movement.accountingDateLabel}
              </Typography>
            </Stack>
          </Box>
        </Stack>

        <Stack spacing={1}>
          <Typography
            color="text.secondary"
            sx={{
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            Descripcion original
          </Typography>
          <Box
            sx={{
              px: 1.75,
              py: 1.5,
              borderRadius: 1.5,
              bgcolor: (theme) => alpha(theme.palette.common.white, 0.03),
              border: "1px solid",
              borderColor: "divider",
            }}
          >
            <Typography sx={{ fontSize: 14 }}>
              {movement.rawDescription ?? movement.business}
            </Typography>
          </Box>
        </Stack>

        <ClassificationEditor
          categories={categories}
          movement={movement}
          reviewLayout
        />

        <Stack
          direction="row"
          spacing={2}
          sx={{ alignItems: "center", justifyContent: "flex-end" }}
        >
          <Button
            startIcon={<DoneRounded />}
            variant="contained"
            onClick={() => {
              startTransition(async () => {
                await updateMovementReviewed({
                  movementId: movement.id,
                  reviewed: true,
                });
              });
            }}
            sx={{ minWidth: 220 }}
          >
            Confirmar y seguir
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
}
