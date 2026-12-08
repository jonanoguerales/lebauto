import { Suspense } from "react";
import { DashboardFeaturesContainer, DashboardFeaturesSkeleton } from "@/pods/dashboard-features";

export default function FeaturesPage() {
  return (
    <Suspense fallback={<DashboardFeaturesSkeleton />}>
      <DashboardFeaturesContainer />
    </Suspense>
  );
}
