import { Banknote, CheckCircle, Clock, FileText, Shield, TrendingUp } from "lucide-react";
import type { SellCarFaqItem, SellCarFeature } from "./sell-car.vm";

// Contenido estático de la página de vender tu coche (AC-15): no hay datos remotos, por eso no hay container.

export const sellSteps: SellCarFeature[] = [
  {
    icon: CheckCircle,
    title: "Valoración gratuita",
    description: "Valoramos tu vehículo sin compromiso y te ofrecemos el mejor precio del mercado.",
  },
  {
    icon: FileText,
    title: "Documentación",
    description: "Nos encargamos de toda la gestión documental para que no tengas que preocuparte.",
  },
  {
    icon: Clock,
    title: "Proceso rápido",
    description: "Completamos todo el proceso en tiempo récord para tu comodidad.",
  },
  {
    icon: Banknote,
    title: "Pago seguro",
    description: "Recibes el pago de forma inmediata y segura, sin esperas ni complicaciones.",
  },
];

export const sellBenefits: SellCarFeature[] = [
  {
    icon: TrendingUp,
    title: "Mejor valoración garantizada",
    description: "Ofrecemos hasta un 10% más que la competencia por tu vehículo.",
  },
  {
    icon: Shield,
    title: "Seguridad y confianza",
    description: "Más de 15 años de experiencia y miles de clientes satisfechos.",
  },
  {
    icon: Clock,
    title: "Proceso en 24-48h",
    description: "Desde la valoración hasta el pago en menos de 48 horas.",
  },
];

export const sellFaqItems: SellCarFaqItem[] = [
  {
    question: "¿Cuánto tiempo tarda el proceso de venta?",
    answer:
      "El proceso completo suele durar entre 24 y 48 horas desde la valoración inicial hasta el pago. Nos esforzamos por hacer el proceso lo más rápido y cómodo posible.",
  },
  {
    question: "¿Qué documentación necesito para vender mi coche?",
    answer:
      "Necesitarás el permiso de circulación, la ficha técnica (ITV), el libro de mantenimiento si lo tienes, y tu DNI. Nosotros nos encargamos de gestionar toda la documentación adicional.",
  },
  {
    question: "¿Cómo se realiza el pago?",
    answer:
      "Ofrecemos varias opciones de pago: transferencia bancaria inmediata, cheque bancario o efectivo (hasta los límites legales establecidos). Tú eliges la que más te convenga.",
  },
  {
    question: "¿Compráis coches con averías o muy antiguos?",
    answer:
      "Sí, compramos vehículos en cualquier estado. La valoración dependerá de factores como la marca, modelo, año, kilometraje y estado general, pero siempre ofrecemos un precio justo.",
  },
  {
    question: "¿Tengo que llevar el coche a vuestras instalaciones?",
    answer:
      "No es necesario para la valoración inicial. Podemos hacer una primera valoración online o telefónica. Para la inspección final y formalización de la venta, sí sería necesario.",
  },
];

/** Datos estructurados (schema.org) del servicio de compra de vehículos. */
export const sellCarJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Servicio de compra de vehículos usados",
  provider: {
    "@type": "AutoDealer",
    name: "Concesionario de Coches de Segunda Mano",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Avenida de los Coches, 123",
      addressLocality: "Madrid",
      postalCode: "28001",
      addressCountry: "ES",
    },
    telephone: "+34912345678",
    priceRange: "€€",
  },
  description:
    "Servicio de compra de vehículos usados con tasación gratuita, gestión de documentación y pago inmediato.",
  offers: {
    "@type": "Offer",
    description: "Tasación gratuita sin compromiso",
  },
};
