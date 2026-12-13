import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/common/components/ui/form";
import { Input } from "@/common/components/ui/input";
import { Checkbox } from "@/common/components/ui/checkbox";
import type { VehicleFormSectionProps } from "./vehicle-form.types";

// Precio, precio financiado, cuota mensual e IVA deducible (pestaña Precios).
export function PricingSection({ control }: VehicleFormSectionProps) {
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <FormField
          control={control}
          name="price"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Precio (€)</FormLabel>
              <FormControl>
                <Input type="number" inputMode="decimal" required {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name="finance_price"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Precio financiado (€)</FormLabel>
              <FormControl>
                <Input type="number" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name="monthly_price"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Cuota mensual (€)</FormLabel>
              <FormControl>
                <Input type="number" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <FormField
        control={control}
        name="iva_deductible"
        render={({ field }) => (
          <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <div className="space-y-1 leading-none">
              <FormLabel>IVA deducible</FormLabel>
              <FormDescription>
                El IVA de este vehículo es deducible para empresas
              </FormDescription>
            </div>
          </FormItem>
        )}
      />
    </>
  );
}
