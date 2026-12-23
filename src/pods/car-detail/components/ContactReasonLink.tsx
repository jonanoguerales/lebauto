"use client";

import type { ComponentProps } from "react";
import { carContactFieldId, type ContactReason } from "../car-contact.vm";

type Props = Omit<ComponentProps<"a">, "href" | "onClick"> & { reason: ContactReason };

/**
 * Enlace al campo «Motivo» del formulario de la ficha (AC-9). El ancla es nativa: el navegador se desplaza y pone el
 * foco en el <select>, también sin JavaScript. La isla solo añade la elección del motivo; el <select> no es
 * controlado, así que basta con cambiar su valor, sin estado compartido con el formulario.
 */
export function ContactReasonLink({ reason, ...props }: Props) {
  const fieldId = carContactFieldId("reason");
  const chooseReason = () => {
    const select = document.getElementById(fieldId);
    if (select instanceof HTMLSelectElement) select.value = reason;
  };
  return <a {...props} href={`#${fieldId}`} onClick={chooseReason} />;
}
