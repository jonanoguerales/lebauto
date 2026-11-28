"use client";

import { useViewStore } from "../car-catalog.store";
import type { CatalogCar } from "../car-catalog.vm";
import CarCardGrid from "@/common/components/CarCardGrid";
import CarCardList from "./CarCardList";

// Filtrar es síncrono en el cliente (hasta T-14), así que no hay recarga que mostrar con skeleton (AC-8).
export default function CarList({ cars }: { cars: CatalogCar[] }) {
  const { view } = useViewStore();

  if (cars.length === 0) {
    return <NoResults />;
  }

  return view === "grid" ? <CarGrid cars={cars} /> : <CarListView cars={cars} />;
}

function NoResults() {
  return (
    <div className="text-center py-12">
      <h3 className="text-xl font-medium mb-2">No se encontraron vehículos</h3>
      <p className="text-muted-foreground">
        Intenta cambiar los filtros de búsqueda para ver más resultados.
      </p>
    </div>
  );
}

function CarGrid({ cars }: { cars: CatalogCar[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 px-1">
      {cars.map((car) => (
        <CarCardGrid key={car.id} car={car} />
      ))}
    </div>
  );
}

function CarListView({ cars }: { cars: CatalogCar[] }) {
  return (
    <div className="space-y-4 px-1">
      {cars.map((car) => (
        <CarCardList key={car.id} car={car} />
      ))}
    </div>
  );
}

