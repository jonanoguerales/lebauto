"use client";

import { AccordionContent, AccordionItem, AccordionTrigger } from "@/common/components/ui/accordion";
import { MapPin } from "lucide-react";
import type { CatalogFacets } from "../../car-catalog.vm";
import { FilterCheckboxGroup } from "./FilterFields";

export function LocationFilter({ facets }: { facets: CatalogFacets }) {
  return (
    <AccordionItem value="ubicacion" className="mb-4">
      <AccordionTrigger className="py-3">
        <div className="flex items-center gap-2">
          <MapPin className="h-5 w-5" aria-hidden="true" />
          <span>Ubicación</span>
        </div>
      </AccordionTrigger>
      <AccordionContent>
        <FilterCheckboxGroup
          filterKey="location"
          legend="Ubicación"
          hideLegend
          className="py-2"
          options={facets.locations.map((location) => ({ value: location, label: location }))}
        />
      </AccordionContent>
    </AccordionItem>
  );
}
