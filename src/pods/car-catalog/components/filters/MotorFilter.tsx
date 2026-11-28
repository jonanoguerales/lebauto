"use client";

import {
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/common/components/ui/accordion";
import { Checkbox } from "@/common/components/ui/checkbox";
import { Label } from "@/common/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/common/components/ui/select";
import { useFilterStore } from "../../car-catalog.store";
import { Wrench } from "lucide-react";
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

export function MotorFilter() {
  const { filters, setFilter, removeFilter, applyFilters } = useFilterStore();

  const handleCheckboxChange = (
    key: "transmission" | "fuel" | "environmentalTag" | "drivetrain",
    value: string,
    checked: boolean
  ) => {
    if (checked) {
      setFilter(key, value);
    } else {
      removeFilter(key, value);
    }
    applyFilters();
  };

  const isChecked = (
    key: "transmission" | "fuel" | "environmentalTag" | "drivetrain",
    value: string
  ) => {
    return filters[key]?.includes(value) ?? false;
  };

  const handleRangeSelect = (
    key:
      | "minPower"
      | "maxPower"
      | "minEngineDisplacement"
      | "maxEngineDisplacement",
    value: string
  ) => {
    if (value === "none") {
      removeFilter(key);
    } else {
      setFilter(key, Number(value));
    }
    applyFilters();
  };

  return (
    <AccordionItem value="motor">
      <AccordionTrigger className="py-3">
        <div className="flex items-center gap-2">
          <Wrench className="h-5 w-5" />
          <span>Motor</span>
        </div>
      </AccordionTrigger>

      <AccordionContent className="space-y-4 mt-4">
        {/* Cambio */}
        <div>
          <h4 className="font-semibold mb-2">Cambio</h4>
          {transmissions.map((t) => (
            <div key={t} className="flex items-center space-x-2 mb-2">
              <Checkbox
                id={`trans-${t}`}
                checked={isChecked("transmission", t)}
                onCheckedChange={(checked) =>
                  handleCheckboxChange("transmission", t, checked === true)
                }
              />
              <Label htmlFor={`trans-${t}`}>{t}</Label>
            </div>
          ))}
        </div>

        {/* Combustible */}
        <div>
          <h4 className="font-semibold mb-2">Combustible</h4>
          {fuels.map((f) => (
            <div key={f} className="flex items-center space-x-2 mb-2">
              <Checkbox
                id={`fuel-${f}`}
                checked={isChecked("fuel", f)}
                onCheckedChange={(checked) =>
                  handleCheckboxChange("fuel", f, checked === true)
                }
              />
              <Label htmlFor={`fuel-${f}`}>{f}</Label>
            </div>
          ))}
        </div>

        {/* Etiqueta medioambiental */}
        <div>
          <h4 className="font-semibold mb-2">Etiqueta medioambiental</h4>
          {envTags.map((tag) => (
            <div key={tag.value} className="flex items-center space-x-2 mb-2">
              <Checkbox
                id={`env-${tag.value}`}
                checked={isChecked("environmentalTag", tag.value)}
                onCheckedChange={(checked) =>
                  handleCheckboxChange(
                    "environmentalTag",
                    tag.value,
                    checked === true
                  )
                }
              />
              <img src={tag.icon} alt={tag.label} className="w-6 h-6" />
              <Label htmlFor={`env-${tag.value}`}>{tag.label}</Label>
            </div>
          ))}
        </div>

        {/* Tracción */}
        <div>
          <h4 className="font-semibold mb-2">Tracción</h4>
          {drivetrains.map((drive) => (
            <div key={drive} className="flex items-center space-x-2 mb-2">
              <Checkbox
                id={`drive-${drive}`}
                checked={isChecked("drivetrain", drive)}
                onCheckedChange={(checked) =>
                  handleCheckboxChange("drivetrain", drive, checked === true)
                }
              />
              <Label htmlFor={`drive-${drive}`}>{drive}</Label>
            </div>
          ))}
        </div>

        {/* Potencia */}
        <div>
          <h4 className="font-semibold mb-2">Potencia (CV)</h4>
          <div className="flex gap-2">
            <Select
              onValueChange={(val) => handleRangeSelect("minPower", val)}
              value={filters.minPower ? String(filters.minPower) : "none"}
            >
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="Desde" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Desde</SelectItem>
                {powerOptions.map((opt) => (
                  <SelectItem key={opt.cv} value={String(opt.cv)}>
                    {formatPowerOption(opt)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              onValueChange={(val) => handleRangeSelect("maxPower", val)}
              value={filters.maxPower ? String(filters.maxPower) : "none"}
            >
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="Hasta" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Hasta</SelectItem>
                {powerOptions.map((opt) => (
                  <SelectItem key={opt.cv} value={String(opt.cv)}>
                    {formatPowerOption(opt)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Cilindrada */}
        <div>
          <h4 className="font-semibold mb-2">Cilindrada (cc)</h4>
          <div className="flex gap-2">
            <Select
              onValueChange={(val) =>
                handleRangeSelect("minEngineDisplacement", val)
              }
              value={
                filters.minEngineDisplacement
                  ? String(filters.minEngineDisplacement)
                  : "none"
              }
            >
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="Desde" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Desde</SelectItem>
                {displacementOptions.map((opt) => (
                  <SelectItem key={opt.cc} value={String(opt.cc)}>
                    {formatDisplacementOption(opt)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              onValueChange={(val) =>
                handleRangeSelect("maxEngineDisplacement", val)
              }
              value={
                filters.maxEngineDisplacement
                  ? String(filters.maxEngineDisplacement)
                  : "none"
              }
            >
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="Hasta" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Hasta</SelectItem>
                {displacementOptions.map((opt) => (
                  <SelectItem key={opt.cc} value={String(opt.cc)}>
                    {formatDisplacementOption(opt)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
