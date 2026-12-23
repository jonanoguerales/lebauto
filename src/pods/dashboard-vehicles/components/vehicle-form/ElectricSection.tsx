import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/common/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/common/components/ui/select";
import { DecimalInput } from "@/common/components/DecimalInput";
import { Input } from "@/common/components/ui/input";
import { Checkbox } from "@/common/components/ui/checkbox";
import type { VehicleFormSectionProps } from "./vehicle-form.types";

// Batería y carga: el diálogo solo la pinta para eléctricos e híbridos enchufables (pestaña Técnico).
export function ElectricSection({ control }: VehicleFormSectionProps) {
  return (
    <div className="border p-4 rounded-md space-y-4">
      <h3 className="font-medium">
        Información específica para vehículos eléctricos/híbridos
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          control={control}
          name="electric_range"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Autonomía eléctrica (km)</FormLabel>
              <FormControl>
                <Input type="number" {...field} value={field.value ?? ""} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name="battery_capacity"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Capacidad de batería (kWh)</FormLabel>
              <FormControl>
                <DecimalInput {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          control={control}
          name="charging_time"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tiempo de carga (horas)</FormLabel>
              <FormControl>
                <DecimalInput {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name="charging_port"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tipo de conector</FormLabel>
              <Select
                onValueChange={field.onChange}
                value={field.value ?? ""}
              >
                <FormControl>
                  <SelectTrigger ref={field.ref} onBlur={field.onBlur}>
                    <SelectValue placeholder="Selecciona un tipo" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Tipo 1">Tipo 1</SelectItem>
                  <SelectItem value="Tipo 2">Tipo 2</SelectItem>
                  <SelectItem value="CCS">CCS</SelectItem>
                  <SelectItem value="CHAdeMO">CHAdeMO</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <FormField
        control={control}
        name="fast_charge"
        render={({ field }) => (
          <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <div className="space-y-1 leading-none">
              <FormLabel>Carga rápida</FormLabel>
              <FormDescription>
                El vehículo dispone de capacidad de carga rápida
              </FormDescription>
            </div>
          </FormItem>
        )}
      />
    </div>
  );
}
