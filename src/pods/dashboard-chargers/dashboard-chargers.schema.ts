// El esquema sigue definido en `@/lib/validations` porque `createCharger` de `src/app/supabase/supabase.ts`
// también usa `ChargerFormValues`, y esa capa compartida no debe importar de un pod (D-03). El pod lo
// consume desde aquí para que mover la definición no toque sus componentes.
// TODO(T-15): definir aquí `chargerSchema` cuando la Server Action del pod sustituya a `createCharger`, y
// borrar `src/lib/validations.ts`.
export { chargerSchema, type ChargerFormInput, type ChargerFormValues } from "@/lib/validations";
