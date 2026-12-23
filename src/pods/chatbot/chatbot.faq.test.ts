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
  ["Documentación necesaria", /DNI/],
  ["documentacion necesaria", /DNI/],
  ["¿Puedo pagar a plazos?", /financiación/],
  ["Quiero vender mi coche", /tasación/],
  ["¿Qué papeles necesito?", /DNI/],
  ["¿Qué garantía tienen?", /garantía de 3 años\.$/],
  ["que garantia tienen", /garantía de 3 años\.$/],
  ["¿Tenéis financiación?", /financiación/],
  ["¿Puedo pedir cita?", /cita previa/],
  ["¿Puedo probar el coche antes de comprarlo?", /cita previa/],
  ["¿Qué garantía tienen los coches?", /garantía de 3 años/],
  ["¿Qué documentación necesito para comprar un coche?", /DNI/],
  ["¿Cuánto cuesta la tasación?", /tasación gratuita/],
  ["¿Cómo funciona la financiación?", /financiación/],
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

it.each([
  "¿Qué coches eléctricos tenéis?",
  "¿Tenéis eléctricos por menos de 30.000 €?",
  "¿Cuál es el coche con más autonomía?",
  "¿Cuál es la cuota del BMW i4?",
  "Eléctricos",
  "¿Cuánta autonomía tienen los eléctricos?",
  "¿Cuánto cuesta el más barato con garantía?",
  "¿Financiáis el Porsche Taycan?",
  "¿Puedo financiar 25.000 €?",
  "¿Qué coches tenéis con garantía?",
  "¿No tienen garantía los Audi?", // la negación no quita que se hable de un Audi
  "Quiero ver coches",
  "¿Qué precio tiene financiado?",
  "¿Los diésel tienen garantía?",
])("AC-21: «%s» depende de los coches: la contesta la IA", (question) => {
  expect(findFAQAnswer(question)).toBeNull();
});

it("AC-21: una marca o un modelo poco conocidos se reconocen por el stock", () => {
  const stock = [{ brand: "Aiways", model: "U5" }];
  expect(findFAQAnswer("¿Tiene garantía el Aiways?")).toMatch(/3 años/);
  expect(findFAQAnswer("¿Tiene garantía el Aiways?", stock)).toBeNull();
  expect(findFAQAnswer("¿Qué garantía tiene el U5?", stock)).toBeNull();
});

it("AC-38: el horario es el de la sede principal, con la tarde del sábado", () => {
  const answer = findFAQAnswer("horario");
  for (const line of [...mainLocation.hours, ...mainLocation.hoursWeekend]) expect(answer).toContain(line);
  expect(answer).toContain("16:00 a 20:00");
});
