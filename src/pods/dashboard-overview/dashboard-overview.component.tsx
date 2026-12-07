import { RecentVehicles } from "./components/RecentVehicles";
import { SalesChart } from "./components/SalesChart";
import { StatsCards } from "./components/StatsCards";
import { VehicleDistributionChart } from "./components/VehicleDistributionChart";
import type { DashboardOverviewVm } from "./dashboard-overview.vm";

// Presentación de la portada del dashboard: recibe el VM y lo reparte. Los dos gráficos son islas de cliente
// (recharts); tarjetas y vehículos recientes son Server Components.
export function DashboardOverview({ overview }: { overview: DashboardOverviewVm }) {
  return (
    <>
      <StatsCards stats={overview.stats} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SalesChart data={overview.monthlySales} />
        <VehicleDistributionChart data={overview.vehicleTypes} />
      </div>

      <RecentVehicles vehicles={overview.recentVehicles} />
    </>
  );
}
