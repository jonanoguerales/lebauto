import type { Control } from "react-hook-form";
import type { ChargerFormInput, ChargerFormValues } from "../../dashboard-chargers.schema";

// El mismo `useForm` del diálogo: entrada del esquema, sin contexto y valores ya transformados por Zod.
export type ChargerFormControl = Control<ChargerFormInput, unknown, ChargerFormValues>;

export interface ChargerFormSectionProps {
  control: ChargerFormControl;
}
