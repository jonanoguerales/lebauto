"use client";

import { useState } from "react";
import { Accordion } from "@/common/components/ui/accordion";
import { useCatalogFilters } from "../car-catalog.hooks";
import { getActiveFilters, getFilterRemovals } from "../car-catalog.filters";
import type { CatalogFacets } from "../car-catalog.vm";
import { ActiveFilters } from "./filters/ActiveFilters";
import { BrandModelFilter } from "./filters/BrandModelFilter";
import { RangeFilter } from "./filters/RangeFilter";
import { BodyFilter } from "./filters/BodyFilter";
import { MotorFilter } from "./filters/MotorFilter";
import { ColorFilter } from "./filters/ColorFilter";
import { LocationFilter } from "./filters/LocationFilter";
import { ConditionFilter } from "./filters/ConditionFilter";

// Compone el panel de filtros. Cada filtro lee y escribe la URL por su cuenta (useCatalogFilters); aquí quedan
// «Tu búsqueda», el reinicio del buscador de marcas al limpiar y la región viva que anuncia los errores de rango
// (una por panel, guía accessible-error-announcement). Los rangos vuelven solos al valor de la URL.
export default function CarFilters({ facets }: { facets: CatalogFacets }) {
  const { filters, removeFilters, clearFilters } = useCatalogFilters();
  const [brandSearchKey, setBrandSearchKey] = useState(0);
  const [announcement, setAnnouncement] = useState("");

  const { brands, modelsByBrand } = facets;
  const activeFilters = getActiveFilters(filters, modelsByBrand, new Date().getFullYear());

  // Quitar un filtro o limpiar puede devolver un rango corregido a otro valor: su error deja de verse
  // (visibleRangeError) y la región viva no debe conservar el texto viejo.
  const handleClearFilters = () => {
    clearFilters();
    setAnnouncement("");
    setBrandSearchKey((key) => key + 1);
  };

  const handleRemoveFilter = (type: string, value: string) => {
    removeFilters(getFilterRemovals(type, value, filters, brands, modelsByBrand));
    setAnnouncement("");
  };

  return (
    <div className="space-y-6 pl-4 pr-[1.8rem] py-2">
      <ActiveFilters activeFilters={activeFilters} onRemove={handleRemoveFilter} onClear={handleClearFilters} />
      <Accordion type="multiple" defaultValue={["marca"]}>
        <BrandModelFilter key={brandSearchKey} facets={facets} />

        <ConditionFilter facets={facets} />

        <RangeFilter name="price" announce={setAnnouncement} />

        <RangeFilter name="year" announce={setAnnouncement} />

        <BodyFilter />
        <MotorFilter />

        <RangeFilter name="km" announce={setAnnouncement} />

        <ColorFilter facets={facets} />

        <LocationFilter facets={facets} />
      </Accordion>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}
