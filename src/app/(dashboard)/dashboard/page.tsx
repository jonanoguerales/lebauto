import { Suspense } from "react";
import { DashboardHeader } from "@/layouts/dashboard";
import { DashboardOverviewContainer, DashboardOverviewSkeleton } from "@/pods/dashboard-overview";

export default function Home() {
  return (
    <div className="space-y-6">
      <DashboardHeader title="Dashboard" description="Resumen general de la gestión de vehículos" />
      <Suspense fallback={<DashboardOverviewSkeleton />}>
        <DashboardOverviewContainer />
      </Suspense>
    </div>
  );
}
