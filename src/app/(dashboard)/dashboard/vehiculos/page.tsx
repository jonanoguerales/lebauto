import { Suspense } from "react";
import { DashboardVehiclesContainer, DashboardVehiclesSkeleton } from "@/pods/dashboard-vehicles";

export default function VehiclesPage() {
  return (
    <Suspense fallback={<DashboardVehiclesSkeleton />}>
      <DashboardVehiclesContainer />
    </Suspense>
  );
}
