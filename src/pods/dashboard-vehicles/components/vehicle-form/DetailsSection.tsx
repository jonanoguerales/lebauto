import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/common/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/common/components/ui/select";
import { Input } from "@/common/components/ui/input";
import type { VehicleFormSectionProps } from "./vehicle-form.types";

// Color, puertas y plazas; ubicación, carrocería y etiqueta medioambiental (pestaña General).
export function DetailsSection({ control }: VehicleFormSectionProps) {
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <FormField
          control={control}
          name="color"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Color</FormLabel>
              <Select
                name={field.name}
                required
                onValueChange={field.onChange}
                value={field.value}
                defaultValue={field.value}
              >
                <FormControl>
                  <SelectTrigger ref={field.ref} onBlur={field.onBlur}>
                    <SelectValue placeholder="Selecciona un color" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Amarillo">Amarillo</SelectItem>
                  <SelectItem value="Azul">Azul</SelectItem>
                  <SelectItem value="Beige">Beige</SelectItem>
                  <SelectItem value="Blanco">Blanco</SelectItem>
                  <SelectItem value="Gris / Plata">
                    Gris / Plata
                  </SelectItem>
                  <SelectItem value="Marrón">Marrón</SelectItem>
                  <SelectItem value="Naranja">Naranja</SelectItem>
                  <SelectItem value="Negro">Negro</SelectItem>
                  <SelectItem value="Rojo">Rojo</SelectItem>
                  <SelectItem value="Rosa">Rosa</SelectItem>
                  <SelectItem value="Verde">Verde</SelectItem>
                  <SelectItem value="Violeta / Lila">
                    Violeta / Lila
                  </SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name="doors"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Puertas</FormLabel>
              <Select
                onValueChange={(value) =>
                  field.onChange(Number(value))
                }
                value={String(field.value)}
                defaultValue={String(field.value)}
              >
                <FormControl>
                  <SelectTrigger ref={field.ref} onBlur={field.onBlur}>
                    <SelectValue placeholder="Selecciona el número de puertas" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="2">2</SelectItem>
                  <SelectItem value="3">3</SelectItem>
                  <SelectItem value="4">4</SelectItem>
                  <SelectItem value="5">5</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name="seats"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Plazas</FormLabel>
              <Select
                onValueChange={(value) =>
                  field.onChange(Number(value))
                }
                value={String(field.value)}
                defaultValue={String(field.value)}
              >
                <FormControl>
                  <SelectTrigger ref={field.ref} onBlur={field.onBlur}>
                    <SelectValue placeholder="Selecciona el número de plazas" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="2">2</SelectItem>
                  <SelectItem value="3">3</SelectItem>
                  <SelectItem value="4">4</SelectItem>
                  <SelectItem value="5">5</SelectItem>
                  <SelectItem value="6">6</SelectItem>
                  <SelectItem value="7">7</SelectItem>
                  <SelectItem value="8">8</SelectItem>
                  <SelectItem value="9">9</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <FormField
          control={control}
          name="location"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Ubicación</FormLabel>
              <FormControl>
                <Input placeholder="Ej: Madrid" maxLength={80} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name="body_type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tipo de carrocería</FormLabel>
              <Select
                onValueChange={field.onChange}
                defaultValue={field.value}
                value={field.value}
              >
                <FormControl>
                  <SelectTrigger ref={field.ref} onBlur={field.onBlur}>
                    <SelectValue placeholder="Selecciona un tipo" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="SUV">SUV</SelectItem>
                  <SelectItem value="Berlina">Berlina</SelectItem>
                  <SelectItem value="Compacto">Compacto</SelectItem>
                  <SelectItem value="Cabrio">Cabrio</SelectItem>
                  <SelectItem value="Coupe">Coupé</SelectItem>
                  <SelectItem value="Familiar">Familiar</SelectItem>
                  <SelectItem value="Monovolumen">
                    Monovolumen
                  </SelectItem>
                  <SelectItem value="Pickup">Pickup</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name="environmental_tag"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Etiqueta medioambiental</FormLabel>
              <Select
                onValueChange={field.onChange}
                defaultValue={field.value}
                value={field.value}
              >
                <FormControl>
                  <SelectTrigger ref={field.ref} onBlur={field.onBlur}>
                    <SelectValue placeholder="Selecciona una etiqueta" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="0">Sin etiqueta</SelectItem>
                  <SelectItem value="B">B</SelectItem>
                  <SelectItem value="C">C</SelectItem>
                  <SelectItem value="ECO">ECO</SelectItem>
                  <SelectItem value="CERO">CERO</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </>
  );
}
