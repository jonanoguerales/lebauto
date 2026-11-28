"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Accordion } from "@/common/components/ui/accordion";
import { useFilterStore } from "../car-catalog.store";
import {
  getActiveFilters,
  getBrandModels,
  getFilterRemovals,
  INITIAL_FILTER_RESETS,
  isDraftFilter,
  type FilterResets,
} from "../car-catalog.filters";
import { buildCatalogHref } from "../car-catalog.url";
import { ActiveFilters } from "./filters/ActiveFilters";
import { BrandModelFilter } from "./filters/BrandModelFilter";
import { PriceFilter } from "./filters/PriceFilter";
import { YearFilter } from "./filters/YearFilter";
import { BodyFilter } from "./filters/BodyFilter";
import { MotorFilter } from "./filters/MotorFilter";
import { KmFilter } from "./filters/KmFilter";
import { ColorFilter } from "./filters/ColorFilter";
import { LocationFilter } from "./filters/LocationFilter";

// Compone el panel de filtros. Cada filtro lee y escribe el store por su cuenta; aquí solo quedan «Tu búsqueda»,
// la sincronización con la URL y los contadores que reinician el estado local de los filtros que lo tienen.
export default function CarFilters() {
  const router = useRouter();
  const { filters, removeFilter, clearFilters, allCars } = useFilterStore();
  const [resets, setResets] = useState<FilterResets>(INITIAL_FILTER_RESETS);

  const { brands, modelsByBrand } = getBrandModels(allCars);
  const activeFilters = getActiveFilters(filters, modelsByBrand, new Date().getFullYear());

  useEffect(() => {
    router.replace(buildCatalogHref(filters), { scroll: false });
  }, [filters]);

  const handleClearFilters = () => {
    clearFilters();
    setResets((prev) => ({
      brand: prev.brand + 1,
      price: prev.price + 1,
      year: prev.year + 1,
      km: prev.km + 1,
      doors: prev.doors + 1,
      seats: prev.seats + 1,
    }));
    router.push("/coches-segunda-mano");
  };

  const handleRemoveFilter = (type: string, value: string) => {
    getFilterRemovals(type, value, filters, brands, modelsByBrand).forEach((removal) =>
      removeFilter(removal.key, removal.value)
    );
    if (isDraftFilter(type)) setResets((prev) => ({ ...prev, [type]: prev[type] + 1 }));
  };

  return (
    <div className="space-y-6 pl-4 pr-[1.8rem] py-2">
      <ActiveFilters activeFilters={activeFilters} onRemove={handleRemoveFilter} onClear={handleClearFilters} />
      <Accordion type="multiple" defaultValue={["marca"]}>
        <BrandModelFilter resets={resets} />

        <PriceFilter resets={resets} />

        <YearFilter resets={resets} />

        <BodyFilter resets={resets} />
        <MotorFilter />

        <KmFilter resets={resets} />

        <ColorFilter />

        <LocationFilter />
      </Accordion>
    </div>
  );
}
