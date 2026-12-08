import { Skeleton } from "@/common/components/ui/skeleton";
import { DashboardHeader } from "@/layouts/dashboard";

const ROWS = 6;

// Misma forma que ChargersManager (D-22): encabezado con el botón, buscador y tabla de siete columnas (imagen de
// 48 px, cinco de texto y dos botones de icono). El h1 es real; los bloques grises no se leen (aria-hidden).
export function DashboardChargersSkeleton() {
  return (
    <div className="space-y-6">
      <DashboardHeader
        title="Gestión de Cargadores"
        description="Administra el inventario de cargadores eléctricos"
        action={<Skeleton aria-hidden="true" className="h-10 w-44" />}
      />
      <div aria-hidden="true">
        <div className="mb-4 flex items-center justify-between">
          <Skeleton className="h-[2.2rem] w-full max-w-sm" />
        </div>
        <div className="overflow-x-auto rounded-md border">
          <div className="flex h-12 items-center gap-4 border-b px-4">
            <Skeleton className="h-4 w-[64px]" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 w-[100px]" />
          </div>
          {Array.from({ length: ROWS }, (_, i) => (
            <div key={i} className="flex items-center gap-4 border-b p-4 last:border-b-0">
              <Skeleton className="size-12 shrink-0" />
              <Skeleton className="h-4 flex-1" />
              <div className="flex w-[100px] gap-1">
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
