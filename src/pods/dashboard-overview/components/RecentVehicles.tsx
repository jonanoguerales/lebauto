import Link from "next/link";
import { Badge } from "@/common/components/ui/badge";
import type { RecentVehicle } from "../dashboard-overview.vm";
import { OverviewSection } from "./OverviewSection";

// Últimos vehículos dados de alta (AC-28). Cada uno enlaza a la gestión de vehículos (AC-33).
export function RecentVehicles({ vehicles }: { vehicles: RecentVehicle[] }) {
  return (
    <OverviewSection id="recent" title="Vehículos recientes" description="Los últimos vehículos añadidos al inventario">
      {vehicles.length === 0 ? (
        <div className="flex flex-col items-center gap-1 rounded-md border border-dashed p-4 text-center text-sm text-muted-foreground">
          <p>Todavía no hay vehículos.</p>
          <Link href="/dashboard/vehiculos" className="inline-flex min-h-11 items-center font-medium text-foreground underline">
            Añade el primero
          </Link>
        </div>
      ) : (
        <ul className="divide-y">
          {vehicles.map((vehicle) => (
            <li key={vehicle.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
              <div>
                <Link href="/dashboard/vehiculos" className="inline-flex min-h-11 items-center font-medium hover:underline">
                  {vehicle.brand} {vehicle.model} ({vehicle.year})
                </Link>
                <p className="text-sm text-muted-foreground">
                  Añadido el <time dateTime={vehicle.addedAt}>{vehicle.addedAtLabel}</time>
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-medium tabular-nums">{vehicle.price}</span>
                <Badge variant="secondary">{vehicle.condition}</Badge>
              </div>
            </li>
          ))}
        </ul>
      )}
    </OverviewSection>
  );
}
