import { Card, CardContent, CardHeader } from "@/common/components/ui/card";
import { Skeleton } from "@/common/components/ui/skeleton";
import { cn } from "@/common/helpers/cn";
import { ADDITIONS_CHART_HEIGHT, DISTRIBUTION_CHART_HEIGHT } from "./overview-sizes";

// Misma forma y alturas que DashboardOverview (D-22): 4 tarjetas, altas por mes, dos repartos (anillo + tabla de
// cabecera y 5 filas de h-8) y 5 vehículos recientes con la estructura de su <li>. El h1 está fuera del
// <Suspense>; aquí todo es aria-hidden.
function SectionSkeleton({ children }: { children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-5 w-64 max-w-full" />
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

const range = (count: number) => Array.from({ length: count }, (_, i) => i);

export function DashboardOverviewSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {range(4).map((i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <Skeleton className="h-5 w-28" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-24" />
              <Skeleton className="h-4 w-36" />
            </CardContent>
          </Card>
        ))}
      </div>
      <SectionSkeleton>
        <Skeleton className={cn(ADDITIONS_CHART_HEIGHT, "w-full")} />
      </SectionSkeleton>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {range(2).map((i) => (
          <SectionSkeleton key={i}>
            <div className="grid items-center gap-4 sm:grid-cols-2">
              <Skeleton className={cn(DISTRIBUTION_CHART_HEIGHT, "mx-auto aspect-square rounded-full")} />
              <div>
                {range(6).map((row) => (
                  <div key={row} className="flex h-8 items-center">
                    <Skeleton className="h-4 w-full" />
                  </div>
                ))}
              </div>
            </div>
          </SectionSkeleton>
        ))}
      </div>
      <SectionSkeleton>
        <ul className="divide-y">
          {range(5).map((i) => (
            <li key={i} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
              <div>
                <div className="flex h-11 items-center">
                  <Skeleton className="h-5 w-48" />
                </div>
                <Skeleton className="h-5 w-36" />
              </div>
              <div className="flex items-center gap-4">
                <Skeleton className="h-6 w-20" />
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
            </li>
          ))}
        </ul>
      </SectionSkeleton>
    </div>
  );
}
