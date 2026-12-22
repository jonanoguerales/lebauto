"use server";

import { z } from "zod";
import { sendValuationEmail } from "@/core/mail";
import { toSellCarFormValues } from "../sell-car.mappers";
import { sellCarSchema } from "../sell-car.schema";
import { SELL_CAR_MESSAGES, emptySellCarValues, type SellCarFormState } from "../sell-car.vm";

/**
 * Vender tu coche (AC-15, AC-17, AC-18) para `useActionState`: valida en el servidor y envía el aviso al
 * concesionario y la copia al usuario. Con datos inválidos devuelve los errores por campo **antes** de tocar el
 * correo. Los emails se envían dentro del `try`: si falta la configuración de correo (CORREO_*), `core/mail` lanza y
 * el usuario ve el mismo mensaje genérico que cuando falla el envío.
 */
export async function submitSellCarForm(_prev: SellCarFormState, formData: FormData): Promise<SellCarFormState> {
  const values = toSellCarFormValues(formData);
  const parsed = sellCarSchema.safeParse(values);

  if (!parsed.success) {
    return { status: "error", fieldErrors: z.flattenError(parsed.error).fieldErrors, values };
  }

  try {
    await sendValuationEmail(parsed.data, "Formulario Web");
    // Valores vacíos: React restablece el formulario tras la acción y los campos quedan en blanco.
    return { status: "success", message: SELL_CAR_MESSAGES.success, values: emptySellCarValues };
  } catch (error) {
    // Solo el tipo de error, sin el mensaje (podría incluir direcciones de correo).
    console.error("Error al enviar la solicitud de tasación:", error instanceof Error ? error.name : "desconocido");
    return { status: "error", message: SELL_CAR_MESSAGES.failure, values };
  }
}
