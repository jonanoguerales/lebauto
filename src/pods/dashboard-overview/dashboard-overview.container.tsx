import { DashboardOverview } from "./dashboard-overview.component";
import { sampleOverview } from "./dashboard-overview.data";

// Enlace con la fuente de datos. Hoy son datos de ejemplo; en T-16 (AC-28) pasará a ser un Server Component
// async que lea las estadísticas desde api/ y las mapee a DashboardOverviewVm.
export function DashboardOverviewContainer() {
  return <DashboardOverview overview={sampleOverview} />;
}
