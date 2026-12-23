"use server";

import {
  sendMail,
  sendCompanyMail,
  sendValuationEmail,
  phoneValuationCompanyEmail,
  supportCallbackCompanyEmail,
  supportCallbackClientEmail,
  supportEmailCompanyEmail,
  supportEmailClientEmail,
} from "@/core/mail";
import type { UserData } from "../chatbot.vm";

// Leads del chatbot (AC-20): tasación en el chat, tasación por teléfono y soporte (llamada y email).
// Los emails se construyen y envían dentro del `try` de cada acción: si falta la configuración de correo
// (CORREO_*), `core/mail` lanza y el usuario ve el mismo mensaje genérico que cuando falla el envío.
export async function submitSellCarChatLead(userData: UserData) {
  if (
    !userData.name ||
    !userData.email ||
    !userData.phone ||
    !userData.brand ||
    !userData.model ||
    !userData.year ||
    !userData.kilometers ||
    !userData.fuel
  ) {
    console.error(
      "Faltan datos en el lead del chatbot para la tasación:",
      userData
    );
    return { success: false, incomplete: true, message: "Faltan datos del lead." };
  }

  const valuationData = {
    name: userData.name,
    email: userData.email,
    phone: userData.phone,
    brand: userData.brand,
    model: userData.model,
    year: userData.year,
    kilometers: userData.kilometers,
    fuel: userData.fuel,
    comments: userData.comments || "Sin comentarios adicionales.",
  };

  try {
    await sendValuationEmail(valuationData, "Chatbot");
    return { success: true, message: "Email de tasación desde chat enviado." };
  } catch (error) {
    console.error("Error al enviar email de tasación desde chatbot:", error);
    return { success: false, message: "Error al enviar el email." };
  }
}

export async function submitPhoneValuationLead(userData: UserData) {
  if (!userData.name || !userData.phone || !userData.brand || !userData.model) {
    console.error("Faltan datos en el lead de tasación telefónica:", userData);
    return { success: false, incomplete: true, message: "Faltan datos del lead." };
  }

  try {
    await sendCompanyMail(
      phoneValuationCompanyEmail({
        name: userData.name,
        phone: userData.phone,
        brand: userData.brand,
        model: userData.model,
      })
    );
    return {
      success: true,
      message: "Notificación de llamada para tasación enviada.",
    };
  } catch (error) {
    console.error("Error al enviar email de tasación telefónica:", error);
    return {
      success: false,
      message: "Error al enviar el email de notificación.",
    };
  }
}

// --- ACCIÓN PARA SOPORTE - SOLICITUD DE LLAMADA (LISTA PARA PRODUCCIÓN) ---
export async function submitSupportCallbackLead(userData: UserData) {
    if (!userData.name || !userData.phone || !userData.email || !userData.userQuestion) {
        console.error("Error en Server Action: Faltan datos en el lead de soporte por llamada.", { userName: userData.name });
        return { success: false, incomplete: true, message: "Faltan datos para procesar la solicitud." };
    }

    try {
        const data = {
            name: userData.name,
            phone: userData.phone,
            email: userData.email,
            userQuestion: userData.userQuestion,
        };
        await Promise.all([
            sendCompanyMail(supportCallbackCompanyEmail(data)),
            sendMail({ to: data.email, ...supportCallbackClientEmail(data) }),
        ]);
        return { success: true };

    } catch (error) {
        console.error("Error al enviar email de soporte (llamada):", error);
        return { success: false, message: "No se pudo enviar la notificación." };
    }
}

// --- ACCIÓN PARA SOPORTE - CONSULTA POR EMAIL (LISTA PARA PRODUCCIÓN) ---
export async function submitSupportEmailLead(userData: UserData) {
    if (!userData.name || !userData.email || !userData.userQuestion) {
        console.error("Error en Server Action: Faltan datos en el lead de soporte por email.", { userName: userData.name });
        return { success: false, incomplete: true, message: "Faltan datos para procesar la solicitud." };
    }

    try {
        const data = {
            name: userData.name,
            email: userData.email,
            phone: userData.phone,
            userQuestion: userData.userQuestion,
        };
        await Promise.all([
            sendCompanyMail(supportEmailCompanyEmail(data)),
            sendMail({ to: data.email, ...supportEmailClientEmail(data) }),
        ]);
        return { success: true };
        
    } catch (error) {
        console.error("Error al enviar email de soporte (email):", error);
        return { success: false, message: "No se pudo enviar la notificación." };
    }
}
