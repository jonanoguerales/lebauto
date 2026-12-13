"use client";

import { Pie, PieChart, Tooltip } from "recharts";
import type { DistributionSlice } from "../dashboard-overview.vm";
import { vehiclesLabel } from "./chart-labels";

// Isla de cliente: solo el anillo de recharts. Cada sector toma su color de `fill` en los datos (recharts 3.11).
// Oculto a los lectores de pantalla y fuera del orden de tabulación (accessibilityLayer quita el tabindex del <svg>
// y rootTabIndex={-1} el del <g> de Pie, que por defecto es 0): la tabla de DistributionCard tiene los mismos datos.
export function DistributionPie({ data }: { data: DistributionSlice[] }) {
  return (
    <div aria-hidden="true" className="size-full">
      <PieChart responsive accessibilityLayer={false} style={{ width: "100%", height: "100%" }}>
        <Pie data={data} dataKey="count" nameKey="name" innerRadius="60%" outerRadius="90%" paddingAngle={2} rootTabIndex={-1} />
        <Tooltip formatter={(value, name) => [vehiclesLabel(Number(value)), name]} />
      </PieChart>
    </div>
  );
}
