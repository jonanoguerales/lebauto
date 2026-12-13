"use client";

import { Bar, BarChart, Tooltip, XAxis, YAxis } from "recharts";
import type { MonthlyAdditions } from "../dashboard-overview.vm";
import { vehiclesLabel } from "./chart-labels";

// Isla de cliente: solo el SVG de recharts. Oculto a los lectores de pantalla y sin capa de teclado
// (accessibilityLayer) porque la tabla de AdditionsChart ya da los datos; la animación respeta reduced motion
// (isAnimationActive "auto" por defecto).
export function AdditionsBarChart({ data }: { data: MonthlyAdditions[] }) {
  return (
    <div aria-hidden="true" className="size-full">
      <BarChart responsive accessibilityLayer={false} data={data} style={{ width: "100%", height: "100%" }}>
        <XAxis dataKey="month" />
        <YAxis allowDecimals={false} width={32} />
        <Tooltip
          formatter={(value) => [vehiclesLabel(Number(value)), "Altas"]}
          labelFormatter={(_, payload) => payload[0]?.payload?.label}
        />
        <Bar dataKey="count" fill="var(--primary)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </div>
  );
}
