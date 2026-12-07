"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/common/components/ui/card";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";

import { formatShareLabel } from "../dashboard-overview.format";
import type { VehicleTypeShare } from "../dashboard-overview.vm";

export function VehicleDistributionChart({ data }: { data: VehicleTypeShare[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Distribución por Tipo</CardTitle>
        <CardDescription>
          Distribución de vehículos por categoría
        </CardDescription>
      </CardHeader>
      <CardContent className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={2}
              dataKey="value"
              label={({ name, percent }) => formatShareLabel(name, percent)}
              labelLine={false}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => [`${value} vehículos`, "Cantidad"]}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
