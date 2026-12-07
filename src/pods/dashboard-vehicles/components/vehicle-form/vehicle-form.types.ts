import type { Control } from "react-hook-form";
import type { VehicleFormInput, VehicleFormValues } from "../../dashboard-vehicles.schema";

// El mismo `useForm` del diálogo: entrada del esquema, sin contexto y valores ya transformados por Zod.
export type VehicleFormControl = Control<VehicleFormInput, unknown, VehicleFormValues>;

export interface VehicleFormSectionProps {
  control: VehicleFormControl;
}
