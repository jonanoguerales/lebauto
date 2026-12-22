"use client";

import { AccordionContent, AccordionItem, AccordionTrigger } from "@/common/components/ui/accordion";
import { BadgeCheck } from "lucide-react";
import type { CatalogFacets } from "../../car-catalog.vm";
import { FilterCheckboxGroup } from "./FilterFields";

// Estado del vehículo (AC-34): casillas con los estados que tienen coches disponibles. Mismo aspecto que Color y
// Ubicación; el grupo va en un fieldset con su legend (oculta, el título ya se ve en el acordeón).
export function ConditionFilter({ facets }: { facets: CatalogFacets }) {
  return (
    <AccordionItem value="estado">
      <AccordionTrigger className="py-3">
        <div className="flex items-center gap-2">
          <BadgeCheck className="h-5 w-5" aria-hidden="true" />
          <span>Estado</span>
        </div>
      </AccordionTrigger>
      <AccordionContent>
        <FilterCheckboxGroup
          filterKey="condition"
          legend="Estado del vehículo"
          hideLegend
          className="py-2"
          options={facets.conditions.map((condition) => ({ value: condition, label: condition }))}
        />
      </AccordionContent>
    </AccordionItem>
  );
}
