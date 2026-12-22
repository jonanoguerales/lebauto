"use client";

import { useState } from "react";
import { Accordion } from "@/common/components/ui/accordion";
import { useCatalogFilters } from "../car-catalog.hooks";
import { getActiveFilters, getFilterRemovals } from "../car-catalog.filters";
import type { CatalogFacets } from "../car-catalog.vm";
import {
  rangeAnnouncement,
  withRangeError,
  type RangeErrors,
  type RangeFieldError,
  type RangeFilterName,
} from "./carFilterRanges";
import { ActiveFilters } from "./filters/ActiveFilters";
import { BrandModelFilter } from "./filters/BrandModelFilter";
import { RangeFilter } from "./filters/RangeFilter";
import { BodyFilter } from "./filters/BodyFilter";
import { MotorFilter } from "./filters/MotorFilter";
import { ColorFilter } from "./filters/ColorFilter";
import { LocationFilter } from "./filters/LocationFilter";
import { ConditionFilter } from "./filters/ConditionFilter";

// Compone el panel de filtros. Cada filtro lee y escribe la URL por su cuenta (useCatalogFilters); aquí quedan
// «Tu búsqueda», el reinicio del buscador de marcas al limpiar y los errores de rango, de los que se deriva la región
// viva del panel (una por panel, guía accessible-error-announcement): si la URL cambia, también desde fuera del
// panel, el error deja de verse y el anuncio se vacía solo.
export default function CarFilters({ facets }: { facets: CatalogFacets }) {
  const { filters, removeFilters, clearFilters } = useCatalogFilters();
  const [brandSearchKey, setBrandSearchKey] = useState(0);
  const [rangeErrors, setRangeErrors] = useState<RangeErrors>({});

  const { brands, modelsByBrand } = facets;
  const currentYear = new Date().getFullYear();
  const activeFilters = getActiveFilters(filters, modelsByBrand, currentYear);
  const announcement = rangeAnnouncement(rangeErrors, filters, currentYear);

  const handleClearFilters = () => {
    clearFilters();
    setBrandSearchKey((key) => key + 1);
  };

  const handleRemoveFilter = (type: string, value: string) => {
    removeFilters(getFilterRemovals(type, value, filters, brands, modelsByBrand));
  };

  const rangeProps = (name: RangeFilterName) => ({
    name,
    error: rangeErrors[name] ?? null,
    onErrorChange: (error: RangeFieldError | null) => setRangeErrors((prev) => withRangeError(prev, name, error)),
  });

  return (
    <div className="space-y-6 pl-4 pr-[1.8rem] py-2">
      <ActiveFilters activeFilters={activeFilters} onRemove={handleRemoveFilter} onClear={handleClearFilters} />
      <Accordion type="multiple" defaultValue={["marca"]}>
        <BrandModelFilter key={brandSearchKey} facets={facets} />

        <ConditionFilter facets={facets} />

        <RangeFilter {...rangeProps("price")} />

        <RangeFilter {...rangeProps("year")} />

        <BodyFilter />
        <MotorFilter />

        <RangeFilter {...rangeProps("km")} />

        <ColorFilter facets={facets} />

        <LocationFilter facets={facets} />
      </Accordion>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}
