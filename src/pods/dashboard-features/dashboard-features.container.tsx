import { getFeatures } from "./api/dashboard-features.api";
import { DashboardFeatures } from "./dashboard-features.component";

// Server Component: carga las características con la sesión del usuario y se las pasa a la isla del CRUD.
// La página lo envuelve en <Suspense> con DashboardFeaturesSkeleton.
export async function DashboardFeaturesContainer() {
  const features = await getFeatures();
  return <DashboardFeatures features={features} />;
}
