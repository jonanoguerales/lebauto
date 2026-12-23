import { useWatch } from "react-hook-form";
import { ChevronDown } from "lucide-react";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/common/components/ui/form";
import { Input } from "@/common/components/ui/input";
import { getConsumptionUnit } from "@/common/helpers/consumption-unit";
import { hasFuelTank } from "../../dashboard-vehicles.schema";
import { CONSUMPTION_CYCLES } from "../../dashboard-vehicles.vm";
import type { VehicleFormSectionProps } from "./vehicle-form.types";

// Datos técnicos que enseña la ficha (AC-9, pestaña Técnico). Un campo vacío es un dato que no se conoce.
export function SpecsSection({ control }: VehicleFormSectionProps) {
  const fuel = useWatch({ control, name: "fuel" });

  return (
    <fieldset className="min-w-0 rounded-md border p-4">
      {/* Flotante para que se vea como el título de la sección de eléctricos y no sobre el borde. */}
      <legend className="float-left mb-1 w-full font-medium">Medidas, prestaciones y consumo</legend>
      <p className="clear-both mb-4 text-sm text-muted-foreground">
        Copia los datos de la ficha técnica de la versión. Lo que dejes vacío no se muestra en la web.
      </p>

      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
        <SpecField control={control} name="length_mm" label="Longitud (mm)" />
        <SpecField control={control} name="width_mm" label="Anchura sin retrovisores (mm)" />
        <SpecField control={control} name="height_mm" label="Altura (mm)" />
        <SpecField control={control} name="weight_kg" label="Peso en orden de marcha, con conductor (kg)" />
        <SpecField control={control} name="trunk_liters" label="Maletero (l)" />
        {hasFuelTank(fuel) && <SpecField control={control} name="fuel_tank_liters" label="Depósito (l)" decimal />}
        <SpecField control={control} name="top_speed_kmh" label="Velocidad máxima (km/h)" />
        <SpecField control={control} name="acceleration_0_100" label="De 0 a 100 km/h (s)" decimal />
        <SpecField
          control={control}
          name="consumption_combined"
          label={`Consumo combinado (${getConsumptionUnit(fuel)})`}
          decimal
        />
        <SpecField control={control} name="co2_g_km" label="Emisiones de CO₂ (g/km)" />
        <FormField
          control={control}
          name="consumption_cycle"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Ciclo de homologación</FormLabel>
              {/* <select> nativo: el de Radix no admite una opción con valor vacío. */}
              <div className="relative">
                <FormControl>
                  <select
                    {...field}
                    value={field.value ?? ""}
                    className="h-11 w-full appearance-none rounded-md border border-input bg-background bg-none py-2 pr-9 pl-3 text-base ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-hidden aria-invalid:border-destructive-text md:text-sm"
                  >
                    <option value="">Sin indicar</option>
                    {CONSUMPTION_CYCLES.map((cycle) => (
                      <option key={cycle} value={cycle}>{cycle}</option>
                    ))}
                  </select>
                </FormControl>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 opacity-50"
                />
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </fieldset>
  );
}

interface SpecFieldProps extends VehicleFormSectionProps {
  name:
    | "length_mm" | "width_mm" | "height_mm" | "weight_kg" | "trunk_liters" | "fuel_tank_liters" | "top_speed_kmh"
    | "acceleration_0_100" | "consumption_combined" | "co2_g_km";
  label: string;
  decimal?: boolean;
}

// Texto con teclado numérico, no type="number": ese entrega "" cuando no entiende lo escrito (p. ej. una coma), y aquí
// vacío significa borrar el dato. Con texto, el esquema lo ve y muestra su mensaje.
function SpecField({ control, name, label, decimal = false }: SpecFieldProps) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input
              type="text"
              inputMode={decimal ? "decimal" : "numeric"}
              autoComplete="off"
              {...field}
              value={field.value ?? ""}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
