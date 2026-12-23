import { expect, it } from "vitest";
import { mainLocation } from "@/core/business/locations";
import { findFAQAnswer } from "./chatbot.faq";

// AC-38 (specs/001-lebauto.md): las respuestas frecuentes se encuentran con y sin tildes, por palabras enteras.
it.each([
  ["¿A qué HORA abrís?", /horario en Madrid/],
  ["¿Abrís los sábados?", /horario en Madrid/],
  ["¿Cuándo cierra el concesionario?", /horario en Madrid/],
  ["¿Está abierto hoy?", /horario en Madrid/],
  ["esta abierto hoy", /horario en Madrid/],
  ["¿Abre los festivos?", /horario en Madrid/],
  ["Eléctricos", /autonomía varía/],
  ["electricos", /autonomía varía/],
  ["Documentación necesaria", /DNI/],
  ["documentacion necesaria", /DNI/],
  ["¿Puedo pagar a plazos?", /financiación/],
  ["Quiero vender mi coche", /tasación/],
  ["¿Qué papeles necesito?", /DNI/],
  ["¿Tenéis eléctricos?", /autonomía varía/],
  ["¿Qué garantía tienen?", /garantía de 3 años\.$/],
  ["que garantia tienen", /garantía de 3 años\.$/],
  ["¿Tenéis financiación?", /financiación/],
  ["¿Cuánta autonomía tienen los eléctricos?", /autonomía varía/],
  ["¿Puedo pedir cita?", /cita previa/],
])("AC-38: «%s» tiene respuesta", (question, answer) => {
  expect(findFAQAnswer(question)).toMatch(answer);
});

it.each([
  "Busco un coche ahora",
  "¿Cuántas horas tardáis?",
  "¿Me lo descargas?",
  "Quiero solicitar información", // contiene «cita»
  "Superfinanciable", // contiene «financia»
  "¿Vendéis motos?",
  "La puerta no cierra",
  "¿Lleva techo abierto?",
  "¿El techo está abierto?",
  "¿Abre el maletero con mando?",
  "elevalunas eléctricos",
  "¿Qué plazos de entrega hay?",
  "¿El seguro cubre el robo?",
  "¿Tiene asientos eléctricos?",
  "¿Me podéis vender un coche?",
  "   ",
])(
  "AC-38: «%s» no recibe una respuesta de otro tema",
  (question) => {
    expect(findFAQAnswer(question)).toBeNull();
  },
);

it("AC-38: el horario es el de la sede principal, con la tarde del sábado", () => {
  const answer = findFAQAnswer("horario");
  for (const line of [...mainLocation.hours, ...mainLocation.hoursWeekend]) expect(answer).toContain(line);
  expect(answer).toContain("16:00 a 20:00");
});
