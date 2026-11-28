"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useViewStore, useFilterStore } from "../car-catalog.store";
import type { CatalogCar } from "../car-catalog.vm";
import CarCardGrid from "@/common/components/CarCardGrid";
import CarCardList from "./CarCardList";
import { CarCardSkeleton } from "@/features/car/skeleton/CarSkeleton";

interface CarListProps {
  cars?: CatalogCar[];
}

function CarList({ cars: carsProp }: CarListProps) {
  const { view } = useViewStore();
  const { filteredCars, isLoading } = useFilterStore();
  const cars = useMemo(
    () => carsProp ?? filteredCars,
    [carsProp, filteredCars]
  );

  const [showSkeleton, setShowSkeleton] = useState(false);

  // El skeleton aparece si la carga dura más de 300 ms (el temporizador es asíncrono, por eso va en un
  // efecto); al terminar la carga se oculta ajustando el estado durante el render.
  useEffect(() => {
    if (!isLoading) return;
    const timer = setTimeout(() => setShowSkeleton(true), 300);
    return () => clearTimeout(timer);
  }, [isLoading]);
  if (!isLoading && showSkeleton) {
    setShowSkeleton(false);
  }

  if (showSkeleton) {
    return <LoadingSkeleton />;
  }

  if (cars.length === 0) {
    return <NoResults />;
  }

  return view === "grid" ? (
    <CarGrid cars={cars} />
  ) : (
    <CarListView cars={cars} />
  );
}

function LoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-1">
      {Array.from({ length: 6 }).map((_, i) => (
        <CarCardSkeleton key={i} />
      ))}
    </div>
  );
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

export default React.memo(CarList);
