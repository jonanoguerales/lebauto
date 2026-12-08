import { Skeleton } from "@/common/components/ui/skeleton";
import { DashboardHeader } from "@/layouts/dashboard";

const ROWS = 6;

// Misma forma que FeaturesManager (D-22): encabezado con el botón, buscador y tabla de dos columnas con un
// campo y dos botones de icono por fila. El h1 es real; los bloques grises no se leen (aria-hidden).
export function DashboardFeaturesSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <DashboardHeader
        title="Gestión de Características"
        description="Administra las características disponibles"
        action={<Skeleton aria-hidden="true" className="h-10 w-48" />}
      />
      <div aria-hidden="true">
        <div className="mb-4 flex items-center justify-between">
          <Skeleton className="h-[2.2rem] w-full max-w-sm" />
        </div>
        <div className="overflow-x-auto rounded-md border">
          <div className="flex h-12 items-center gap-4 border-b px-4">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="ml-auto h-4 w-[120px]" />
          </div>
          {Array.from({ length: ROWS }, (_, i) => (
            <div key={i} className="flex items-center gap-4 border-b p-2 last:border-b-0">
              <Skeleton className="h-10 flex-1" />
              <div className="flex w-[120px] gap-2">
                <Skeleton className="size-10" />
                <Skeleton className="size-10" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
