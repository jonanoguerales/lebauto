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
import { MonthlyPaymentOutput } from "./MonthlyPaymentOutput";
import type { VehicleFormSectionProps } from "./vehicle-form.types";

// Precio, precio financiado, cuota mensual calculada e IVA deducible (pestaña Precios). Los precios son campos de texto
// con teclado numérico, como los datos técnicos: type="number" se come la coma y «20000,5» acabaría en 200005.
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
                <Input type="text" inputMode="decimal" autoComplete="off" required {...field} />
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
                <Input type="text" inputMode="decimal" autoComplete="off" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <MonthlyPaymentOutput control={control} />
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
