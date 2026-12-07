import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/common/components/ui/form";
import { Input } from "@/common/components/ui/input";
import { Textarea } from "@/common/components/ui/textarea";
import type { ChargerFormSectionProps } from "./charger-form.types";

// Detalles adicionales opcionales: eficiencia, dimensiones, peso, garantía y notas de compatibilidad.
export function DetailsSection({ control }: ChargerFormSectionProps) {
  return (
    <>
      <h3 className="text-lg font-medium pt-4 border-t">Detalles Adicionales (Opcional)</h3>
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
         <FormField
          control={control}
          name="efficiency"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Eficiencia (%)</FormLabel>
              <FormControl>
                  <Input 
                      type="number" 
                      step="0.1" 
                      placeholder="Ej: 95" 
                      value={field.value === undefined ? '' : field.value}
                      onChange={e => field.onChange(e.target.value === '' ? undefined : parseFloat(e.target.value))} 
                  />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name="dimensions"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Dimensiones</FormLabel>
              <FormControl><Input placeholder="Ej: 200x150x80 mm" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name="weight_kg"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Peso (kg)</FormLabel>
              <FormControl>
                  <Input 
                      type="number" 
                      step="0.1" 
                      placeholder="Ej: 5.5" 
                      value={field.value === undefined ? '' : field.value}
                      onChange={e => field.onChange(e.target.value === '' ? undefined : parseFloat(e.target.value))} 
                  />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name="warranty_years"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Garantía (años)</FormLabel>
               <FormControl>
                  <Input 
                      type="number" 
                      step="1" 
                      placeholder="Ej: 2" 
                      value={field.value === undefined ? '' : field.value}
                      onChange={e => field.onChange(e.target.value === '' ? undefined : parseInt(e.target.value, 10))} 
                  />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
      <FormField
        control={control}
        name="compatibility_notes"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Notas de Compatibilidad</FormLabel>
            <FormControl><Textarea placeholder="Ej: Compatible con todos los vehículos con conector Tipo 2..." {...field} rows={3} /></FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
}
