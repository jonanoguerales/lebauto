import { Suspense } from "react";
import { DashboardChargersContainer, DashboardChargersSkeleton } from "@/pods/dashboard-chargers";

export default function ChargersPage() {
  return (
    <Suspense fallback={<DashboardChargersSkeleton />}>
      <DashboardChargersContainer />
    </Suspense>
  );
}
