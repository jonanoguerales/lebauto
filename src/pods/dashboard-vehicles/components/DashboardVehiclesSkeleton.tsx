import { Skeleton } from "@/common/components/ui/skeleton";
import { DashboardHeader } from "@/layouts/dashboard";

const ROWS = 6;

// Misma forma que VehiclesManager (D-22): encabezado con el botón, buscador y tabla de seis columnas (cinco de
// texto y el botón de acciones). El h1 es real; los bloques grises no se leen (aria-hidden).
export function DashboardVehiclesSkeleton() {
  return (
    <div className="space-y-6">
      <DashboardHeader
        title="Gestión de Vehículos"
        description="Administra tu inventario de vehículos"
        action={<Skeleton aria-hidden="true" className="h-10 w-40" />}
      />
      <div aria-hidden="true">
        <div className="mb-4 flex items-center justify-between">
          <Skeleton className="h-[2.2rem] w-full max-w-sm" />
        </div>
        <div className="overflow-x-auto rounded-md border">
          <div className="flex h-12 items-center gap-4 border-b px-4">
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 w-[120px]" />
          </div>
          {Array.from({ length: ROWS }, (_, i) => (
            <div key={i} className="flex items-center gap-4 border-b p-4 last:border-b-0">
              <Skeleton className="h-4 flex-1" />
              <div className="w-[120px]">
                <Skeleton className="size-10" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
