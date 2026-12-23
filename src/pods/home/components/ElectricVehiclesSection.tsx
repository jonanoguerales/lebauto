import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/common/components/ui/button";
import CarCardGrid from "@/common/components/CarCardGrid";
import { FinancingNote } from "@/common/components/FinancingNote";
import type { HomeElectricVehicle } from "../home.vm";
import { ScrollCarousel } from "./ScrollCarousel";

interface ElectricVehiclesSectionProps {
  vehicles: HomeElectricVehicle[];
}

// Server Component: los coches llegan en el HTML; solo el carrusel (flechas y puntos) es isla de cliente.
export function ElectricVehiclesSection({ vehicles }: ElectricVehiclesSectionProps) {
  return (
    <section className="py-20">
      <div className="container mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div>
            <h2 className="text-3xl font-bold">¿Buscas un vehículo eléctrico?</h2>
            <p className="text-muted-foreground mt-2">
              Descubre nuestra selección de vehículos 100% eléctricos
            </p>
          </div>
          <Button variant="outline" className="group shrink-0" asChild>
            <Link href="/coches-segunda-mano?fuel=Eléctrico">
              Ver todos los vehículos eléctricos
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
        </div>

        {vehicles.length === 0 ? (
          <p className="text-center text-muted-foreground">
            No hay vehículos eléctricos destacados en este momento.
          </p>
        ) : (
          <>
            <ScrollCarousel
              desktopGrid
              label="Vehículos eléctricos destacados"
              arrowsClassName="hidden sm:flex"
              slideClassName="basis-[85%] sm:basis-[65%] md:basis-[48%]"
              items={vehicles.map((vehicle) => ({ id: vehicle.id, content: <CarCardGrid car={vehicle} /> }))}
            />
            <FinancingNote cars={vehicles} />
          </>
        )}
      </div>
    </section>
  );
}
