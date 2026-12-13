import type { MonthlyAdditions } from "../dashboard-overview.vm";
import { AdditionsBarChart } from "./AdditionsBarChart";
import { ADDITIONS_CHART_HEIGHT } from "./overview-sizes";
import { EmptyChart, OverviewSection } from "./OverviewSection";

// Altas por mes (AC-28). El SVG es decorativo para los lectores de pantalla; su alternativa es la tabla sr-only
// con los mismos datos (Modern Web Guidance, accessibility: «semantic data tables as alternatives»).
export function AdditionsChart({ data }: { data: MonthlyAdditions[] }) {
  const hasAdditions = data.some(({ count }) => count > 0);
  return (
    <OverviewSection id="additions" title="Altas por mes" description="Vehículos dados de alta en los últimos 12 meses">
      <div className={ADDITIONS_CHART_HEIGHT}>
        {hasAdditions ? (
          <AdditionsBarChart data={data} />
        ) : (
          <EmptyChart>No hay altas en los últimos 12 meses. Los vehículos que añadas aparecerán aquí.</EmptyChart>
        )}
      </div>
      {hasAdditions && (
        <table className="sr-only">
          <caption>Altas por mes en los últimos 12 meses</caption>
          <thead>
            <tr>
              <th scope="col">Mes</th>
              <th scope="col">Altas</th>
            </tr>
          </thead>
          <tbody>
            {data.map(({ label, count }) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td>{count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </OverviewSection>
  );
}
