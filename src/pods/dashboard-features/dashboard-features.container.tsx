import { requireAdmin } from "@/core/auth/require-admin";
import { getFeatures } from "./api/dashboard-features.api";
import { DashboardFeatures } from "./dashboard-features.component";

// Server Component: carga las características con la sesión del usuario y se las pasa a la isla del CRUD.
// La página lo envuelve en <Suspense> con DashboardFeaturesSkeleton.
// Solo admin (D-13): el layout no impide que la página se ejecute, así que sin permisos no se consulta nada.
export async function DashboardFeaturesContainer() {
  if (!(await requireAdmin()).ok) return null;
  const features = await getFeatures();
  return <DashboardFeatures features={features} />;
}
