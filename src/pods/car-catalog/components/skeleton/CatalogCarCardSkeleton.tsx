import { Skeleton } from "@/common/components/ui/skeleton";

// Skeleton de CatalogCarCard con su misma forma en cada vista y las mismas variantes de contenedor: cuadrícula y, en
// una tarjeta de 32rem o más desde 1024 px (vista de lista), foto de 300 px, datos y columna de precios.
// Un solo árbol para las dos vistas (antes, un skeleton de cada vista en el HTML).
export function CatalogCarCardSkeleton() {
  return (
    <div className="@container bg-card rounded-lg border shadow-xs animate-pulse">
      <div className="lg:@lg:flex">
        <Skeleton className="h-48 w-full rounded-none rounded-t-lg lg:@lg:h-auto lg:@lg:w-[300px] lg:@lg:shrink-0 lg:@lg:rounded-none lg:@lg:rounded-l-lg" />
        <div className="p-4 lg:@lg:p-6 lg:@lg:grow">
          <Skeleton className="h-6 w-3/4 mb-2 lg:@lg:h-7 lg:@lg:w-1/2" />
          <Skeleton className="h-4 w-1/2 mb-4 lg:@lg:h-5 lg:@lg:w-1/3" />

          <div className="grid grid-cols-2 gap-2 mb-4 lg:@lg:grid-cols-4 lg:@lg:gap-4 lg:@lg:mt-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i}>
                <Skeleton className="h-3 w-20 mb-1" />
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </div>

          <div className="flex gap-2 mb-4 lg:@lg:mb-0">
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-6 w-24 rounded-full" />
          </div>

          <div className="border-t pt-4 lg:@lg:hidden">
            <div className="flex justify-between items-baseline mb-2">
              <Skeleton className="h-6 w-24" />
              <Skeleton className="h-4 w-16" />
            </div>
          </div>
        </div>
        <div className="hidden p-6 border-l flex-col justify-between gap-6 lg:@lg:flex">
          <div className="space-y-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-4 w-20" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-6 w-24" />
          </div>
        </div>
      </div>
    </div>
  );
}
