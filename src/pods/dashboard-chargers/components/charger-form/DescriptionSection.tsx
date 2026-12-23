import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/common/components/ui/form";
import { Textarea } from "@/common/components/ui/textarea";
import { InputTags } from "./InputTags";
import type { ChargerFormSectionProps } from "./charger-form.types";

// Características (etiquetas) y descripción.
export function DescriptionSection({ control }: ChargerFormSectionProps) {
  return (
    <>
      <FormField
        control={control}
        name="features"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Características</FormLabel>
            <FormControl>
              <InputTags
                ref={field.ref}
                onBlur={field.onBlur}
                value={field.value || []}
                onChange={field.onChange}
                placeholder="Añade características y presiona Enter"
              />
            </FormControl>
            <FormDescription>
              Lista de características clave. Presiona Enter para añadir cada una.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="description"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Descripción (Opcional)</FormLabel>
            <FormControl><Textarea placeholder="Describe el cargador, sus ventajas, etc." {...field} rows={4} /></FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
}
