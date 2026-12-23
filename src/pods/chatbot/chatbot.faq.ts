import { mainLocation, mainOpeningHours } from "@/core/business/locations";
import { CAR_WARRANTY } from "@/core/business/warranty";
import { mentionsCar, type StockModel } from "./chatbot.search";
import { normalizeText, wholeWords } from "./chatbot.text";

// Respuestas frecuentes del chat (AC-38): solo lo que no depende de un coche. `pattern`: palabras o frases enteras, sin
// tildes. Ante la duda, sin respuesta: contesta entonces la IA, que conoce el stock (AC-21). Gana la primera que coincide.
const faqs: { pattern: string; answer: string }[] = [
  {
    pattern: "horarios?|(?:a|hasta) que hora (?:abr|cerr|cierr|esta)\\w*|cuando (?:abr|cerr|cierr)\\w*|abris|abren|cerrais|estais abiertos|abiertos? (?:hoy|manana|ahora|los|el concesionario)|abre (?:hoy|manana|los)|festivos?|sabados?|domingos?",
    answer: `Este es nuestro horario en ${mainLocation.city}: ${mainOpeningHours.join(". ")}.`,
  },
  {
    pattern: "financi\\w+|a plazos",
    answer:
      "Sí, ofrecemos diversas opciones de financiación adaptadas a tus necesidades. Uno de nuestros asesores puede darte más detalles.",
  },
  {
    pattern: "garantias?",
    answer: `Todos nuestros coches de segunda mano incluyen una garantía de ${CAR_WARRANTY}.`,
  },
  {
    pattern: "tasacion|tasar|tasais|(?:vender|valorar|venderos) (?:mi|nuestro) \\w+",
    answer:
      "Claro, puedes solicitar una tasación gratuita y sin compromiso de tu vehículo a través de nuestra sección «Vender mi coche» en la web, o visitándonos.",
  },
  {
    pattern: "cita|ver (?:un|el) coche|probar(?:lo| (?:un |el |los )?coches?)|prueba de conduccion",
    answer:
      "Te recomendamos solicitar cita previa para asegurar una atención personalizada y que el vehículo esté disponible. Puedes hacerlo por teléfono o a través del formulario de contacto en nuestra web.",
  },
  {
    pattern: "que (?:documentacion|documentos?|papeles)|(?:documentacion|documentos|papeles) necesari[oa]s?|requisitos",
    answer:
      "Para comprar un coche, generalmente necesitarás tu DNI/NIE y justificante de domicilio. Para financiar, se te pedirán documentos adicionales. Un asesor te guiará en el proceso.",
  },
];

// Preguntas por los coches en venta aunque no nombren ninguno. Lo que cuesta una tasación no lo es.
const STOCK_QUESTION = wholeWords(
  "precios?|cuanto (?:cuestan?|valen?)(?! (?:\\w+ )?tasa)|barat[oa]s?|car[oa]s?|economic[oa]s?|cuotas?|autonomia|kilometr\\w+|kms?|potentes?|" +
    "(?:que|cual(?:es)?|cuantos|algun|otros?|vuestros) (?:coches?|vehiculos?|modelos?|marcas?)|(?:teneis|hay|vendeis) (?:\\w+ )?(?:coches?|vehiculos?)|stock|disponibles?",
);

/** `stock`: marcas y modelos en venta, para reconocer también los menos conocidos. */
export function findFAQAnswer(question: string, stock?: StockModel[]): string | null {
  const words = normalizeText(question);
  if (STOCK_QUESTION.test(words) || mentionsCar(question, stock)) return null;
  return faqs.find(({ pattern }) => wholeWords(pattern).test(words))?.answer ?? null;
}
