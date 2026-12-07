import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/common/components/ui/card"
import { Badge } from "@/common/components/ui/badge"
import { formatCurrency } from "@/common/helpers/format-price"
import Link from "next/link"
import { statusBadgeVariant } from "../dashboard-overview.format"
import type { RecentVehicle } from "../dashboard-overview.vm"

export function RecentVehicles({ vehicles }: { vehicles: RecentVehicle[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Vehículos Recientes</CardTitle>
        <CardDescription>Los últimos vehículos añadidos al inventario</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {vehicles.map((vehicle) => (
            <div key={vehicle.id} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
              <div>
                <Link href="/dashboard/vehiculos" className="font-medium hover:underline">
                  {vehicle.brand} {vehicle.model} ({vehicle.year})
                </Link>
                <div className="text-sm text-muted-foreground">
                  Añadido el {new Date(vehicle.addedAt).toLocaleDateString()}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="font-medium">{formatCurrency(vehicle.price)}</div>
                </div>
                <Badge variant={statusBadgeVariant(vehicle.status)}>{vehicle.status}</Badge>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
