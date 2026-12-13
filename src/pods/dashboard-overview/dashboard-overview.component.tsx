import { AdditionsChart } from "./components/AdditionsChart";
import { DistributionCard } from "./components/DistributionCard";
import { RecentVehicles } from "./components/RecentVehicles";
import { StatsCards } from "./components/StatsCards";
import type { DashboardOverviewVm } from "./dashboard-overview.vm";

// Presentación de la portada del dashboard. Todo es Server Component salvo el SVG de cada gráfico (islas de
// recharts); las tablas que sirven de alternativa textual se renderizan en el servidor.
export function DashboardOverview({ overview }: { overview: DashboardOverviewVm }) {
  return (
    <div className="space-y-6">
      <StatsCards stats={overview.stats} />
      <AdditionsChart data={overview.monthlyAdditions} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <DistributionCard
          id="body-type"
          title="Por carrocería"
          description="Vehículos publicados según su carrocería"
          data={overview.bodyTypes}
        />
        <DistributionCard
          id="fuel"
          title="Por combustible"
          description="Vehículos publicados según su combustible"
          data={overview.fuels}
        />
      </div>
      <RecentVehicles vehicles={overview.recentVehicles} />
    </div>
  );
}
