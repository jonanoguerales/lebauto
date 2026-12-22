import type { LucideIcon } from "lucide-react";

export interface SellCarFeature {
  icon: LucideIcon;
  title: string;
  description: string;
}

export interface SellCarFaqItem {
  question: string;
  answer: string;
}

// Formulario de vender tu coche (AC-15, AC-17, AC-18). Sin dependencias: la isla del formulario importa de aquí y no
// de sell-car.schema.ts, para que zod no viaje al navegador.

export type SellCarField =
  | "name"
  | "email"
  | "phone"
  | "brand"
  | "model"
  | "year"
  | "kilometers"
  | "fuel"
  | "comments";

/** Lo que escribió la persona, tal cual, para volver a rellenar los campos tras un error (también sin JS). */
export type SellCarFormValues = Record<SellCarField, string>;

/** Estado que devuelve `submitSellCarForm` a `useActionState`. Serializable: viaja en el HTML sin JavaScript. */
export interface SellCarFormState {
  status: "idle" | "error" | "success";
  /** Resultado del envío (éxito o fallo del correo). Los errores de validación van en `fieldErrors`. */
  message?: string;
  fieldErrors?: Partial<Record<SellCarField, string[]>>;
  values: SellCarFormValues;
}

/** Opciones de combustible: las mismas que tenía el desplegable. */
export const FUEL_TYPES = ["Gasolina", "Diésel", "Híbrido", "Eléctrico", "GLP", "Otro"] as const;

/** Límites de cada campo: los aplica el esquema y se repiten como `minLength`/`maxLength` en el HTML. */
export const SELL_CAR_LIMITS = {
  name: { min: 2, max: 100 },
  email: { max: 254 },
  phone: { min: 5, max: 20 },
  brand: { max: 50 },
  model: { max: 50 },
  /** El máximo es el año actual + 1: lo calcula el esquema al validar. */
  year: { min: 1950, length: 4 },
  /** Hasta 9 999 999 km; se admiten puntos y espacios como separador de miles (máx. 10 caracteres). */
  kilometers: { digits: 7, max: 10 },
  comments: { max: 2000 },
} as const;

/** Resultado del envío, que se muestra junto al formulario (AC-15). */
export const SELL_CAR_MESSAGES = {
  success: "Hemos recibido tu solicitud de valoración. Te hemos enviado una copia por email y te llamaremos pronto.",
  failure: "No hemos podido enviar tu solicitud. Inténtalo de nuevo más tarde o llámanos por teléfono.",
} as const;

export const emptySellCarValues: SellCarFormValues = {
  name: "",
  email: "",
  phone: "",
  brand: "",
  model: "",
  year: "",
  kilometers: "",
  fuel: "",
  comments: "",
};

export const initialSellCarState: SellCarFormState = { status: "idle", values: emptySellCarValues };
