"use client";

import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/common/components/ui/accordion";
import { Checkbox } from "@/common/components/ui/checkbox";
import { Label } from "@/common/components/ui/label";
import Image from "next/image";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/common/components/ui/select";
import { CarFront } from "lucide-react";
import { useResettableState } from "@/common/hooks/useResettableState";
import { useFilterStore } from "../../car-catalog.store";
import type { FilterResets } from "../../car-catalog.filters";

interface BodyTypeOption {
  value: string;
  label: string;
  image: string;
}

const uniqueBodyTypes: BodyTypeOption[] = [
  { value: "SUV", label: "SUV", image: "/tipo-carroceria/body-4x4-suv.png" },
  { value: "Berlina", label: "Berlina", image: "/tipo-carroceria/body-berlina.png" },
  { value: "Compacto", label: "Compacto", image: "/tipo-carroceria/body-compacto.png" },
  { value: "Cabrio", label: "Cabrio", image: "/tipo-carroceria/body-cabrio.png" },
  { value: "Coupe", label: "Coupe", image: "/tipo-carroceria/body-coupe.png" },
  { value: "Familiar", label: "Familiar", image: "/tipo-carroceria/body-familiar.png" },
  { value: "Monovolumen", label: "Monovolumen", image: "/tipo-carroceria/body-monovolumen.png" },
  { value: "Pickup", label: "Pick-up", image: "/tipo-carroceria/body-pick-up.png" },
];

export function BodyFilter({ resets }: { resets: FilterResets }) {
  const { filters, setFilter, removeFilter } = useFilterStore();
  const [doorFrom, setDoorFromState] = useResettableState(filters.doorFrom || 2, 2, resets.doors);
  const [doorTo, setDoorToState] = useResettableState(filters.doorTo || 5, 5, resets.doors);
  const [seatFrom, setSeatFromState] = useResettableState(filters.seatFrom || 2, 2, resets.seats);
  const [seatTo, setSeatToState] = useResettableState(filters.seatTo || 5, 5, resets.seats);

  const setDoorFrom = (value: number) => {
    setDoorFromState(value);
    setFilter("doorFrom", value);
  };
  const setDoorTo = (value: number) => {
    setDoorToState(value);
    setFilter("doorTo", value);
  };
  const setSeatFrom = (value: number) => {
    setSeatFromState(value);
    setFilter("seatFrom", value);
  };
  const setSeatTo = (value: number) => {
    setSeatToState(value);
    setFilter("seatTo", value);
  };

  const handleBodyTypeChange = (bodyType: string, checked: boolean) => {
    if (checked) {
      setFilter("bodyType", bodyType);
    } else {
      removeFilter("bodyType", bodyType);
    }
  };

  const doorOptions = [2, 3, 4, 5];
  const seatOptions = [2, 3, 4, 5, 6, 7, 8, 9];

  return (
    <AccordionItem value="bodyType">
      <AccordionTrigger className="py-3">
      <div className="flex items-center gap-2">
          <div>
          <CarFront className="h-5 w-5" />
          </div>
          <span>Carrocería</span>
        </div>
      </AccordionTrigger>
      <AccordionContent>
        <div className="space-y-6">
          {/* Carrocería */}
          <div>
            <Label className="block mb-2 font-semibold">
              Tipo de Carrocería
            </Label>
            <div className="grid grid-cols-2 gap-4">
              {uniqueBodyTypes.map((body) => (
                <div key={body.value} className="flex items-center gap-2">
                  <Checkbox
                    id={`bodytype-${body.value}`}
                    checked={filters.bodyType?.includes(body.value) || false}
                    onCheckedChange={(checked) =>
                      handleBodyTypeChange(body.value, checked === true)
                    }
                  />
                  <Label htmlFor={`bodytype-${body.value}`} className="flex flex-col items-center gap-2">
                    <Image src={body.image} alt={body.label} width={100} height={56} />
                    <span>{body.label}</span>
                  </Label>
                </div>
              ))}
            </div>
          </div>
          {/* Puertas */}
          <div>
            <Label className="block mb-2 font-semibold">Puertas</Label>
            <div className="grid grid-cols-2 gap-4 p-1">
              <div>
                <Label className="mb-1">Desde</Label>
                <Select value={doorFrom.toString()} onValueChange={(value) => setDoorFrom(Number(value))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Desde" />
                  </SelectTrigger>
                  <SelectContent>
                    {doorOptions.map((opt) => (
                      <SelectItem key={opt} value={opt.toString()}>
                        {opt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="mb-1">Hasta</Label>
                <Select value={doorTo.toString()} onValueChange={(value) => setDoorTo(Number(value))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Hasta" />
                  </SelectTrigger>
                  <SelectContent>
                    {doorOptions.map((opt) => (
                      <SelectItem key={opt} value={opt.toString()}>
                        {opt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          {/* Plazas */}
          <div>
            <Label className="block mb-2 font-semibold">Plazas</Label>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Desde</Label>
                <Select value={seatFrom.toString()} onValueChange={(value) => setSeatFrom(Number(value))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Desde" />
                  </SelectTrigger>
                  <SelectContent>
                    {seatOptions.map((opt) => (
                      <SelectItem key={opt} value={opt.toString()}>
                        {opt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Hasta</Label>
                <Select value={seatTo.toString()} onValueChange={(value) => setSeatTo(Number(value))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Hasta" />
                  </SelectTrigger>
                  <SelectContent>
                    {seatOptions.map((opt) => (
                      <SelectItem key={opt} value={opt.toString()}>
                        {opt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
