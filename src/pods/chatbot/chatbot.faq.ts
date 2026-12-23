import { mainLocation, mainOpeningHours } from "@/core/business/locations";
import { CAR_WARRANTY } from "@/core/business/warranty";
import { normalizeText, wholeWords } from "./chatbot.text";

// Respuestas frecuentes del chat (AC-38). `pattern`: palabras o frases enteras, sin tildes. Ante la duda, sin
// respuesta: el chat ofrece entonces contactar. Gana la primera que coincide.
const faqs: { pattern: string; answer: string }[] = [
  {
    pattern: "horarios?|(?:a|hasta) que hora (?:abr|cerr|cierr|esta)\\w*|cuando (?:abr|cerr|cierr)\\w*|abris|abren|cerrais|estais abiertos|abiertos? (?:hoy|manana|ahora|los|el concesionario)|abre (?:hoy|manana|los)|festivos?|sabados?|domingos?",
    answer: `Este es nuestro horario en ${mainLocation.city}: ${mainOpeningHours.join(". ")}.`,
  },
  {
    pattern: "financi\\w+|a plazos|cuotas?",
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
    pattern: "cita|ver (?:un |el |los )?coches?|probar(?:lo| (?:un |el |los )?coches?)|prueba de conduccion",
    answer:
      "Te recomendamos solicitar cita previa para asegurar una atención personalizada y que el vehículo esté disponible. Puedes hacerlo por teléfono o a través del formulario de contacto en nuestra web.",
  },
  {
    pattern: "que (?:documentacion|documentos?|papeles)|(?:documentacion|documentos|papeles) necesari[oa]s?|requisitos",
    answer:
      "Para comprar un coche, generalmente necesitarás tu DNI/NIE y justificante de domicilio. Para financiar, se te pedirán documentos adicionales. Un asesor te guiará en el proceso.",
  },
  {
    pattern: "^electric[oa]s?$|(?:coches?|vehiculos?|teneis|los|hay) electricos?|autonomia|cargador(?:es)?|cargar el coche|puntos? de carga",
    answer:
      "Los coches eléctricos tienen muchas ventajas, como menores costes de mantenimiento y cero emisiones. La autonomía varía por modelo. Ofrecemos asesoramiento en puntos de carga.",
  },
];

export function findFAQAnswer(question: string): string | null {
  const words = normalizeText(question);
  return faqs.find(({ pattern }) => wholeWords(pattern).test(words))?.answer ?? null;
}
