"use client";

import { AccordionContent, AccordionItem, AccordionTrigger } from "@/common/components/ui/accordion";
import { Checkbox } from "@/common/components/ui/checkbox";
import { Label } from "@/common/components/ui/label";
import { BadgeCheck } from "lucide-react";
import { useCatalogFilters } from "../../car-catalog.hooks";
import type { CatalogCar } from "../../car-catalog.vm";
import { getUniqueConditions } from "../../car-catalog.filters";

// Estado del vehículo (AC-34): casillas con los estados que tienen coches disponibles. Mismo aspecto que Color y
// Ubicación; el grupo va en un fieldset con su legend (oculta, el título ya se ve en el acordeón).
export function ConditionFilter({ allCars }: { allCars: CatalogCar[] }) {
  const { filters, setFilter, removeFilter } = useCatalogFilters();
  const conditions = getUniqueConditions(allCars);

  const handleConditionChange = (condition: string, checked: boolean) => {
    if (checked) setFilter("condition", condition);
    else removeFilter("condition", condition);
  };

  return (
    <AccordionItem value="estado">
      <AccordionTrigger className="py-3">
        <div className="flex items-center gap-2">
          <BadgeCheck className="h-5 w-5" aria-hidden="true" />
          <span>Estado</span>
        </div>
      </AccordionTrigger>
      <AccordionContent>
        <fieldset className="space-y-2 py-2">
          <legend className="sr-only">Estado del vehículo</legend>
          {conditions.map((condition) => (
            <div key={condition} className="flex items-center space-x-2">
              <Checkbox
                id={`condition-${condition}`}
                checked={filters.condition?.includes(condition) || false}
                onCheckedChange={(checked) => handleConditionChange(condition, checked === true)}
              />
              <Label htmlFor={`condition-${condition}`}>{condition}</Label>
            </div>
          ))}
        </fieldset>
      </AccordionContent>
    </AccordionItem>
  );
}
