import { expect, it } from "vitest";
import { mainLocation } from "@/core/business/locations";
import { contactDetails, contactFaqItems } from "./contact.data";

it("AC-38: contacto dice el horario de la sede principal, con la tarde del sábado, y 3 años de garantía", () => {
  const hours = [...mainLocation.hours, ...mainLocation.hoursWeekend];
  expect(contactDetails.find((detail) => detail.title === "Horario")?.lines).toEqual([...hours, "Domingos cerrado"]);
  const answers = contactFaqItems.map((item) => item.answer).join("\n");
  for (const line of hours) expect(answers).toContain(line);
  expect(answers).toContain("garantía de 3 años.");
  expect(answers).not.toMatch(/12 meses|24 meses/);
});
