import type { SellCarField, SellCarFormValues } from "./sell-car.vm";

const FIELDS = [
  "name",
  "email",
  "phone",
  "brand",
  "model",
  "year",
  "kilometers",
  "fuel",
  "comments",
] as const satisfies readonly SellCarField[];

/**
 * Lee los campos del formulario de vender tu coche de un `FormData` (AC-15, AC-18). Lo que no llega o no es texto
 * (un fichero, un campo ausente, el combustible sin elegir) queda como cadena vacía, y el esquema lo rechaza con su
 * mensaje en español.
 */
export function toSellCarFormValues(formData: FormData): SellCarFormValues {
  return Object.fromEntries(
    FIELDS.map((field) => {
      const value = formData.get(field);
      return [field, typeof value === "string" ? value : ""];
    }),
  ) as SellCarFormValues;
}
