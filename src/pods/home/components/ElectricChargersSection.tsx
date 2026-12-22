import Link from "next/link";
import { ArrowRight, Zap } from "lucide-react";
import { Button } from "@/common/components/ui/button";
import { Badge } from "@/common/components/ui/badge";
import ChargerCard from "@/common/components/ChargerCard";
import type { HomeCharger } from "../home.vm";
import { ScrollCarousel } from "./ScrollCarousel";

interface ElectricChargersSectionProps {
  chargers: HomeCharger[];
}

// Server Component: los cargadores llegan en el HTML; solo el carrusel (flechas y puntos) es isla de cliente.
export function ElectricChargersSection({ chargers }: ElectricChargersSectionProps) {
  return (
    <section className="py-20" role="region" aria-labelledby="electric-chargers-title">
      <div className="container mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-4">
          <div>
            <Badge className="mb-3" variant="outline">
              <Zap className="h-3 w-3 mr-1.5" /> Soluciones de Carga
            </Badge>
            <h2 id="electric-chargers-title" className="text-3xl md:text-4xl font-bold">Cargadores para tu Vehículo Eléctrico</h2>
            <p className="text-lg text-muted-foreground mt-2 max-w-2xl">
              Instalamos el punto de carga que necesitas en tu vivienda, comunidad o empresa.
            </p>
          </div>
          <Button variant="outline" className="group shrink-0" asChild>
            <Link href="/cargadores">
              Ver todos los cargadores
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
        </div>

        {chargers.length === 0 ? (
          <p className="text-center text-muted-foreground">No hay cargadores destacados en este momento.</p>
        ) : (
          <ScrollCarousel
            desktopGrid
            label="Cargadores destacados"
            arrowsClassName="hidden md:flex"
            slideClassName="basis-[85%] sm:basis-[65%] md:basis-[48%]"
            items={chargers.map((charger) => ({ id: charger.id, content: <ChargerCard charger={charger} /> }))}
          />
        )}
      </div>
    </section>
  );
}
