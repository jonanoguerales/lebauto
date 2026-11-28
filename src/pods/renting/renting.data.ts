import { CalendarDays, Car, FileText, Landmark, LifeBuoy, Replace, ShieldCheck, Wrench } from "lucide-react";
import type { RentingFaqItem, RentingFeature, RentingOffer } from "./renting.vm";

// Contenido estático de la página de renting: no hay tabla de ofertas en Supabase (por eso el pod no tiene api/).

export const featuredOffers: RentingOffer[] = [
  { id: 1, brand: "Tesla", model: "Model 3", image: "/coches/tesla-model-3.jpg", fee: 450, term: 48, tag: "CERO" },
  { id: 2, brand: "BMW", model: "i4", image: "/coches/bmw-i4.jpg", fee: 520, term: 48, tag: "CERO" },
  { id: 3, brand: "Audi", model: "A4", image: "/coches/audi-a4.jpg", fee: 480, term: 36, tag: "ECO" },
  { id: 4, brand: "Porsche", model: "Taycan", image: "/coches/porsche-taycan.jpg", fee: 1250, term: 48, tag: "CERO" },
];

export const includedServices: RentingFeature[] = [
  { icon: Wrench, title: "Mantenimiento y Averías", description: "Todas las revisiones, mantenimientos y reparaciones están cubiertas." },
  { icon: ShieldCheck, title: "Seguro a Todo Riesgo", description: "Conduce con total tranquilidad con un seguro completo sin franquicia." },
  { icon: Landmark, title: "Impuestos Incluidos", description: "Nos encargamos del pago de impuestos como el de circulación." },
  { icon: LifeBuoy, title: "Asistencia en Carretera", description: "Servicio de asistencia 24/7, los 365 días del año, desde el km 0." },
  { icon: Replace, title: "Cambio de Neumáticos", description: "Sustitución de neumáticos por desgaste según el kilometraje contratado." },
  { icon: FileText, title: "Gestión de Multas", description: "Te ayudamos a gestionar cualquier multa de tráfico que puedas recibir." },
];

export const processSteps: RentingFeature[] = [
  {
    icon: Car,
    title: "Elige tu Coche",
    description: "Explora nuestro catálogo y elige el vehículo que mejor se adapta a ti, desde eléctricos hasta SUVs.",
  },
  {
    icon: CalendarDays,
    title: "Personaliza tu Plan",
    description: "Selecciona el plazo de tu contrato (de 12 a 60 meses) y el kilometraje anual que necesitas.",
  },
  {
    icon: FileText,
    title: "Envía la Documentación",
    description: "Completa un sencillo formulario online y adjunta la documentación necesaria para el estudio de viabilidad.",
  },
];

export const faqItems: RentingFaqItem[] = [
  {
    question: "¿Qué es exactamente el renting?",
    answer: "El renting es un alquiler a largo plazo (normalmente de 1 a 5 años) por el que pagas una cuota mensual fija. Esta cuota incluye el uso del vehículo y todos los servicios asociados como seguro, mantenimiento, impuestos y asistencia, para que no tengas que preocuparte de nada.",
  },
  {
    question: "¿Qué necesito para contratar un renting?",
    answer: "Para particulares, generalmente se solicita DNI, las últimas nóminas y la declaración de la renta. Para empresas y autónomos, se requiere documentación fiscal y financiera. En todos los casos, se realiza un estudio de viabilidad económica.",
  },
  {
    question: "¿Qué ocurre si supero los kilómetros contratados?",
    answer: "Si superas el kilometraje anual contratado, se aplica un pequeño coste por cada kilómetro extra, que se especifica en tu contrato. De la misma forma, si haces menos kilómetros de los contratados, se te abonará una cantidad.",
  },
  {
    question: "Al finalizar el contrato, ¿puedo comprar el coche?",
    answer: "El renting es un contrato de alquiler, por lo que al finalizar, la opción estándar es devolver el vehículo. Sin embargo, puedes optar por renovar el contrato con un coche nuevo, extender el actual o, en algunos casos, solicitar una oferta para comprar el vehículo.",
  },
];
