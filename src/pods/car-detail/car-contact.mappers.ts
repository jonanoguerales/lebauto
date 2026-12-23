import { CAR_CONTACT_FIELDS, type CarContactValues } from "./car-contact.vm";

/**
 * Lee los campos del formulario de la ficha de un `FormData` (AC-18). Lo que no llega o no es texto queda como cadena
 * vacía, y el esquema lo rechaza con su mensaje en español.
 */
export function toCarContactValues(formData: FormData): CarContactValues {
  return Object.fromEntries(
    CAR_CONTACT_FIELDS.map((field) => {
      const value = formData.get(field);
      return [field, typeof value === "string" ? value : ""];
    }),
  ) as CarContactValues;
}
