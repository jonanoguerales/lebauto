"use server";

import { z } from "zod";
import { getPublicEnv } from "@/core/env.public";
import { carLeadClientEmail, carLeadCompanyEmail, sendCompanyMail, sendMail } from "@/core/mail";
import { toCarContactValues } from "../car-contact.mappers";
import { carContactSchema, carSlugSchema } from "../car-contact.schema";
import { CAR_CONTACT_MESSAGES, CONTACT_REASONS, getCarName, getCarPath, type CarContactState } from "../car-contact.vm";
import { mapCarDetailRowToVm } from "../car-detail.mappers";
import { getCarBySlug } from "./car-detail.api";

/**
 * «Solicitar información» de la ficha (AC-9, AC-16 a AC-18) para `useActionState`: aviso al concesionario y
 * confirmación al usuario. Del coche solo llega el slug: el nombre se lee aquí de la base de datos (la misma lectura
 * cacheada que la ficha). Un slug mal formado o sin coche responde como un fallo de envío, sin tocar el correo.
 */
export async function submitCarContactForm(_prev: CarContactState, formData: FormData): Promise<CarContactState> {
  const values = toCarContactValues(formData);
  const parsed = carContactSchema.safeParse(values);
  if (!parsed.success) {
    return { status: "error", fieldErrors: z.flattenError(parsed.error).fieldErrors, values };
  }

  const failure: CarContactState = { status: "error", message: CAR_CONTACT_MESSAGES.failure, values };
  const slug = carSlugSchema.safeParse(formData.get("slug"));
  if (!slug.success) return failure;

  try {
    const row = await getCarBySlug(slug.data);
    if (!row) return failure;

    const car = { name: getCarName(mapCarDetailRowToVm(row)), path: getCarPath(slug.data) };
    const lead = { ...parsed.data, car, reason: CONTACT_REASONS[parsed.data.reason] };
    await sendCompanyMail(carLeadCompanyEmail(lead, getPublicEnv().NEXT_PUBLIC_SITE_URL));
    await sendMail({ to: lead.email, ...carLeadClientEmail(lead) });
    return { status: "success", message: CAR_CONTACT_MESSAGES.success };
  } catch (error) {
    // Solo el tipo de error, sin el mensaje (podría incluir direcciones de correo).
    console.error("Error al enviar la solicitud de la ficha:", error instanceof Error ? error.name : "desconocido");
    return failure;
  }
}
