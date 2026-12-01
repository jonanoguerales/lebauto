"use client";

import { useState } from "react";
import { Accordion } from "@/common/components/ui/accordion";
import { useCatalogFilters } from "../car-catalog.hooks";
import { getActiveFilters, getBrandModels, getFilterRemovals } from "../car-catalog.filters";
import type { CatalogCar } from "../car-catalog.vm";
import { ActiveFilters } from "./filters/ActiveFilters";
import { BrandModelFilter } from "./filters/BrandModelFilter";
import { PriceFilter } from "./filters/PriceFilter";
import { YearFilter } from "./filters/YearFilter";
import { BodyFilter } from "./filters/BodyFilter";
import { MotorFilter } from "./filters/MotorFilter";
import { KmFilter } from "./filters/KmFilter";
import { ColorFilter } from "./filters/ColorFilter";
import { LocationFilter } from "./filters/LocationFilter";
import { ConditionFilter } from "./filters/ConditionFilter";

// Compone el panel de filtros. Cada filtro lee y escribe la URL por su cuenta (useCatalogFilters); aquí quedan
// «Tu búsqueda» y el reinicio del buscador de marcas al limpiar. Los rangos vuelven solos al valor de la URL.
export default function CarFilters({ allCars }: { allCars: CatalogCar[] }) {
  const { filters, removeFilters, clearFilters } = useCatalogFilters();
  const [brandSearchKey, setBrandSearchKey] = useState(0);

  const { brands, modelsByBrand } = getBrandModels(allCars);
  const activeFilters = getActiveFilters(filters, modelsByBrand, new Date().getFullYear());

  const handleClearFilters = () => {
    clearFilters();
    setBrandSearchKey((key) => key + 1);
  };

  const handleRemoveFilter = (type: string, value: string) => {
    removeFilters(getFilterRemovals(type, value, filters, brands, modelsByBrand));
  };

  return (
    <div className="space-y-6 pl-4 pr-[1.8rem] py-2">
      <ActiveFilters activeFilters={activeFilters} onRemove={handleRemoveFilter} onClear={handleClearFilters} />
      <Accordion type="multiple" defaultValue={["marca"]}>
        <BrandModelFilter key={brandSearchKey} allCars={allCars} />

        <ConditionFilter allCars={allCars} />

        <PriceFilter />

        <YearFilter />

        <BodyFilter />
        <MotorFilter />

        <KmFilter />

        <ColorFilter allCars={allCars} />

        <LocationFilter allCars={allCars} />
      </Accordion>
    </div>
  );
}
