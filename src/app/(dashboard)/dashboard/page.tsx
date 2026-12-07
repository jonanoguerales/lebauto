import { DashboardHeader } from "@/layouts/dashboard";
import { DashboardOverviewContainer } from "@/pods/dashboard-overview";

export default function Home() {
  return (
    <div className="space-y-6">
      <DashboardHeader
        title="Dashboard"
        description="Resumen general de la gestión de vehículos"
      />
      <DashboardOverviewContainer />
    </div>
  );
}
