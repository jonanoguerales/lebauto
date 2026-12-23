"use client";

import Image from "next/image";
import { Wrench } from "lucide-react";
import { AccordionContent, AccordionItem, AccordionTrigger } from "@/common/components/ui/accordion";
import { useCatalogFilters } from "../../car-catalog.hooks";
import type { NumberFilterKey } from "../../car-catalog.vm";
import { FilterCheckboxGroup, FilterSelectRange, type FilterOption, type SelectBound } from "./FilterFields";
import {
  displacementOptions,
  drivetrains,
  envTags,
  formatDisplacementOption,
  formatPowerOption,
  fuels,
  powerOptions,
  transmissions,
} from "./motor-filter.options";

const asOptions = (values: readonly string[]): FilterOption[] => values.map((value) => ({ value, label: value }));

// El distintivo es decorativo: la etiqueta ya dice «Etiqueta ECO» (antes el alt repetía el mismo texto).
const envTagOptions: FilterOption[] = envTags.map((tag) => ({
  value: tag.value,
  label: (
    <>
      <Image src={tag.icon} alt="" width={24} height={24} className="w-6 h-6" />
      {tag.label}
    </>
  ),
}));

const powerSelectOptions = powerOptions.map((opt) => ({ value: String(opt.cv), label: formatPowerOption(opt) }));
const displacementSelectOptions = displacementOptions.map((opt) => ({
  value: String(opt.cc),
  label: formatDisplacementOption(opt),
}));

export function MotorFilter() {
  const { filters, setFilter, removeFilter } = useCatalogFilters();

  // «none» = sin límite: quita el parámetro de la URL.
  const bound = (key: NumberFilterKey): SelectBound => ({
    value: filters[key] ? String(filters[key]) : "none",
    onChange: (value) => (value === "none" ? removeFilter(key) : setFilter(key, Number(value))),
  });

  return (
    <AccordionItem value="motor">
      <AccordionTrigger className="py-3">
        <div className="flex items-center gap-2">
          <Wrench className="h-5 w-5" aria-hidden="true" />
          <span>Motor</span>
        </div>
      </AccordionTrigger>

      <AccordionContent className="space-y-4 mt-4">
        <FilterCheckboxGroup filterKey="transmission" legend="Cambio" options={asOptions(transmissions)} />
        <FilterCheckboxGroup filterKey="fuel" legend="Combustible" options={asOptions(fuels)} />
        <FilterCheckboxGroup filterKey="environmentalTag" legend="Etiqueta medioambiental" options={envTagOptions} />
        <FilterCheckboxGroup filterKey="drivetrain" legend="Tracción" options={asOptions(drivetrains)} />
        <FilterSelectRange
          legend="Potencia (CV)"
          optional
          from={bound("minPower")}
          to={bound("maxPower")}
          options={powerSelectOptions}
        />
        <FilterSelectRange
          legend="Cilindrada (cc)"
          optional
          from={bound("minEngineDisplacement")}
          to={bound("maxEngineDisplacement")}
          options={displacementSelectOptions}
        />
      </AccordionContent>
    </AccordionItem>
  );
}
