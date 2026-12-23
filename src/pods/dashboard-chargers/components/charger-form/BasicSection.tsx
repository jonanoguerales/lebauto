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
import { DecimalInput } from "@/common/components/DecimalInput";
import { Input } from "@/common/components/ui/input";
import { CHARGER_NAME_MAX_LENGTH } from "../../dashboard-chargers.schema";
import type { ChargerFormSectionProps } from "./charger-form.types";

// Datos básicos (nombre y marca) y especificaciones técnicas (potencia, conector y categoría).
export function BasicSection({ control }: ChargerFormSectionProps) {
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FormField
          control={control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nombre del Cargador <span aria-hidden="true">*</span></FormLabel>
              <FormControl>
                <Input placeholder="Ej: Wallbox Pro 22kW" required maxLength={CHARGER_NAME_MAX_LENGTH} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name="brand"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Marca (Opcional)</FormLabel>
              <FormControl><Input placeholder="Ej: Lebauto Charge" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <FormField
          control={control}
          name="power_kw"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Potencia (kW) <span aria-hidden="true">*</span></FormLabel>
              <FormControl><DecimalInput placeholder="Ej: 7,4" required {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name="connector_type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tipo de Conector</FormLabel>
               <Select onValueChange={field.onChange} value={field.value} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger><SelectValue placeholder="Selecciona conector" /></SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Tipo 1">Tipo 1 (SAE J1772)</SelectItem>
                  <SelectItem value="Tipo 2">Tipo 2 (Mennekes)</SelectItem>
                  <SelectItem value="CCS Combo 1">CCS Combo 1</SelectItem>
                  <SelectItem value="CCS Combo 2">CCS Combo 2</SelectItem>
                  <SelectItem value="CHAdeMO">CHAdeMO</SelectItem>
                  <SelectItem value="GBT">GBT (China)</SelectItem>
                  <SelectItem value="Schuko">Schuko (Doméstico UE)</SelectItem>
                  <SelectItem value="Otro">Otro</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name="category"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Categoría</FormLabel>
              <Select onValueChange={field.onChange} value={field.value} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger><SelectValue placeholder="Selecciona categoría" /></SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="home">Doméstico</SelectItem>
                  <SelectItem value="community">Comunitario</SelectItem>
                  <SelectItem value="business">Empresarial</SelectItem>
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
