"use server";

import { sendValuationEmail } from "@/core/mail";
import { sellCarSchema, type SellCarFormState } from "../sell-car.schema";

// Vender tu coche (AC-15, AC-17): valida en el servidor y envía el aviso al concesionario y la copia al usuario.
// Los emails se envían dentro del `try`: si falta la configuración de correo (CORREO_*), `core/mail` lanza y el
// usuario ve el mismo mensaje genérico que cuando falla el envío.
export async function submitSellCarForm(
  _prevState: SellCarFormState,
  formData: FormData
): Promise<SellCarFormState> {
  const rawData = Object.fromEntries(formData.entries());
  const result = sellCarSchema.safeParse(rawData);

  if (!result.success) {
    return {
      success: false,
      message: "Por favor, revisa los campos del formulario.",
      errors: result.error.flatten().fieldErrors,
      submitting: false,
    };
  }

  try {
    await sendValuationEmail(result.data, "Formulario Web");
    return {
      success: true,
      message: "Solicitud enviada correctamente. Revisa tu correo para confirmar.",
      errors: {},
      submitting: false,
    };
  } catch (error) {
    console.error("Error al enviar email de tasación desde formulario:", error);
    return {
      success: false,
      message: "Error al enviar el formulario. Intenta más tarde.",
      errors: {},
      submitting: false,
    };
  }
}
