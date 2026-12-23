import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/common/components/ui/form";
import { DecimalInput } from "@/common/components/DecimalInput";
import type { ChargerFormSectionProps } from "./charger-form.types";

// Precio y coste de instalación (opcional).
export function PricingSection({ control }: ChargerFormSectionProps) {
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FormField
          control={control}
          name="price_eur"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Precio (€) <span aria-hidden="true">*</span></FormLabel>
              <FormControl><DecimalInput placeholder="Ej: 699,99" required {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name="installation_cost_eur"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Coste Instalación (€) (Opcional)</FormLabel>
              <FormControl>
                <DecimalInput placeholder="Ej: 350" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </>
  );
}
