import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/common/components/ui/form";
import { Textarea } from "@/common/components/ui/textarea";
import type { VehicleFormSectionProps } from "./vehicle-form.types";

// Descripción libre del vehículo (pestaña Descripción).
export function DescriptionSection({ control }: VehicleFormSectionProps) {
  return (
    <>
      <FormField
        control={control}
        name="description"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Descripción</FormLabel>
            <FormControl>
              <Textarea
                placeholder="Describe el vehículo con detalle..."
                className="min-h-[200px]"
                maxLength={5000}
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
}
