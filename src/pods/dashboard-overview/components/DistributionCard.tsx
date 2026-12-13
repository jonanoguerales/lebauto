import type { DistributionSlice } from "../dashboard-overview.vm";
import { DistributionPie } from "./DistributionPie";
import { DISTRIBUTION_CHART_HEIGHT } from "./overview-sizes";
import { EmptyChart, OverviewSection } from "./OverviewSection";

interface DistributionCardProps {
  id: string;
  title: string;
  description: string;
  data: DistributionSlice[];
}

// Reparto por categoría (AC-28): el anillo es decorativo y la tabla visible hace de leyenda y de alternativa
// textual (Modern Web Guidance, accessibility y responsive-table: tabla semántica con caption y th).
export function DistributionCard({ id, title, description, data }: DistributionCardProps) {
  if (data.length === 0) {
    return (
      <OverviewSection id={id} title={title} description={description}>
        <div className={DISTRIBUTION_CHART_HEIGHT}>
          <EmptyChart>Sin vehículos publicados todavía.</EmptyChart>
        </div>
      </OverviewSection>
    );
  }
  return (
    <OverviewSection id={id} title={title} description={description}>
      <div className="grid items-center gap-4 sm:grid-cols-2">
        <div className={DISTRIBUTION_CHART_HEIGHT}>
          <DistributionPie data={data} />
        </div>
        <table className="w-full text-sm">
          <caption className="sr-only">{`${title}: vehículos y porcentaje`}</caption>
          <thead className="text-muted-foreground">
            <tr className="h-8 text-left">
              <th scope="col" className="font-medium">Categoría</th>
              <th scope="col" className="text-right font-medium">Vehículos</th>
              <th scope="col" className="text-right font-medium">%</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {data.map(({ name, count, percent, fill }) => (
              <tr key={name} className="h-8 border-t">
                <th scope="row" className="font-normal">
                  <span className="flex items-center gap-2 text-left">
                    <span aria-hidden="true" className="size-3 shrink-0 rounded-sm" style={{ backgroundColor: fill }} />
                    {name}
                  </span>
                </th>
                <td className="text-right">{count}</td>
                <td className="text-right">{percent}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </OverviewSection>
  );
}
