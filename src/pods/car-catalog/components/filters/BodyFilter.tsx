"use client";

import Image from "next/image";
import { CarFront } from "lucide-react";
import { AccordionContent, AccordionItem, AccordionTrigger } from "@/common/components/ui/accordion";
import { CATALOG_VALUES } from "@/common/helpers/catalog-search";
import { useCatalogFilters } from "../../car-catalog.hooks";
import type { NumberFilterKey } from "../../car-catalog.vm";
import { FilterCheckboxGroup, FilterSelectRange, type FilterOption, type SelectBound } from "./FilterFields";

const uniqueBodyTypes: { value: (typeof CATALOG_VALUES.bodyType)[number]; label: string; image: string }[] = [
  { value: "SUV", label: "SUV", image: "/tipo-carroceria/body-4x4-suv.png" },
  { value: "Berlina", label: "Berlina", image: "/tipo-carroceria/body-berlina.png" },
  { value: "Compacto", label: "Compacto", image: "/tipo-carroceria/body-compacto.png" },
  { value: "Cabrio", label: "Cabrio", image: "/tipo-carroceria/body-cabrio.png" },
  { value: "Coupe", label: "Coupe", image: "/tipo-carroceria/body-coupe.png" },
  { value: "Familiar", label: "Familiar", image: "/tipo-carroceria/body-familiar.png" },
  { value: "Monovolumen", label: "Monovolumen", image: "/tipo-carroceria/body-monovolumen.png" },
  { value: "Pickup", label: "Pick-up", image: "/tipo-carroceria/body-pick-up.png" },
];

// La silueta es decorativa: el nombre de la carrocería ya está en la etiqueta (antes el alt lo repetía).
const bodyTypeOptions: FilterOption[] = uniqueBodyTypes.map((body) => ({
  value: body.value,
  label: (
    <span className="flex flex-col items-center gap-2">
      <Image src={body.image} alt="" width={100} height={56} />
      <span>{body.label}</span>
    </span>
  ),
}));

const toOptions = (values: number[]) => values.map((n) => ({ value: String(n), label: String(n) }));
const doorOptions = toOptions([2, 3, 4, 5]);
const seatOptions = toOptions([2, 3, 4, 5, 6, 7, 8, 9]);

export function BodyFilter() {
  const { filters, setFilter } = useCatalogFilters();
  // Puertas y plazas se leen directamente de la URL (los selects aplican al elegir, sin borrador).
  const bound = (key: NumberFilterKey, fallback: number): SelectBound => ({
    value: String(filters[key] || fallback),
    onChange: (value) => setFilter(key, Number(value)),
  });

  return (
    <AccordionItem value="bodyType">
      <AccordionTrigger className="py-3">
        <div className="flex items-center gap-2">
          <CarFront className="h-5 w-5" aria-hidden="true" />
          <span>Carrocería</span>
        </div>
      </AccordionTrigger>
      <AccordionContent>
        <div className="space-y-6">
          <FilterCheckboxGroup
            filterKey="bodyType"
            legend="Tipo de carrocería"
            listClassName="grid grid-cols-2 gap-4"
            options={bodyTypeOptions}
          />
          <FilterSelectRange legend="Puertas" from={bound("doorFrom", 2)} to={bound("doorTo", 5)} options={doorOptions} />
          <FilterSelectRange legend="Plazas" from={bound("seatFrom", 2)} to={bound("seatTo", 5)} options={seatOptions} />
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
