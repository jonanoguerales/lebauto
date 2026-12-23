import { Clock, MapPin, Phone } from "lucide-react";
import { mainLocation, mainOpeningHours, mainPhoneHref } from "@/core/business/locations";
import { CAR_WARRANTY } from "@/core/business/warranty";
import type { ContactDetail, ContactFaqItem } from "./contact.vm";

// Contenido estático de la página de contacto (AC-14): no hay datos remotos, por eso no hay container.

export const contactPhone = { label: mainLocation.phone, href: mainPhoneHref };

export const contactEmailHref = "mailto:info@lebauto.com";

const contactAddress = [mainLocation.address, mainLocation.addressLine2];

export const contactMapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(contactAddress.join(", "))}&hl=es&z=15&output=embed`;

export const contactDetails: ContactDetail[] = [
  {
    icon: MapPin,
    title: "Dirección",
    lines: contactAddress,
  },
  {
    icon: Phone,
    title: "Teléfono",
    lines: [contactPhone.label],
    href: contactPhone.href,
  },
  {
    icon: Clock,
    title: "Horario",
    lines: mainOpeningHours,
  },
];

export const contactFaqItems: ContactFaqItem[] = [
  {
    question: "¿Cuál es el horario de apertura del concesionario?",
    answer: `Este es el horario de nuestro concesionario de ${mainLocation.city}: ${mainOpeningHours.join(". ")}.`,
  },
  {
    question: "¿Necesito cita previa para ver un vehículo?",
    answer: "No es obligatorio, pero te recomendamos solicitar cita previa para garantizar una atención personalizada y que el vehículo que te interesa esté disponible para su visualización. Puedes solicitar cita a través de nuestro formulario de contacto o llamando por teléfono.",
  },
  {
    question: "¿Ofrecéis financiación para la compra de vehículos?",
    answer: "Sí, ofrecemos diversas opciones de financiación adaptadas a tus necesidades. Trabajamos con varias entidades financieras para ofrecerte las mejores condiciones. Nuestros asesores te informarán detalladamente sobre todas las opciones disponibles.",
  },
  {
    question: "¿Cuánto tiempo de garantía tienen los vehículos de segunda mano?",
    answer: `Todos nuestros vehículos de segunda mano incluyen una garantía de ${CAR_WARRANTY}. La garantía cubre las piezas y mano de obra en caso de avería mecánica o eléctrica.`,
  },
  {
    question: "¿Realizáis tasación de vehículos para compra o cambio?",
    answer: "Sí, ofrecemos un servicio gratuito de tasación de tu vehículo actual. Puedes traerlo a nuestras instalaciones o utilizar nuestro formulario de tasación online para obtener una valoración aproximada. El valor de tasación puede aplicarse como parte del pago de tu nuevo vehículo.",
  },
  {
    question: "¿Puedo probar el vehículo antes de comprarlo?",
    answer: "Por supuesto, animamos a todos nuestros clientes a realizar una prueba de conducción del vehículo que les interesa. Solo necesitarás presentar tu carnet de conducir válido y concertar una cita con nuestro equipo de ventas.",
  },
  {
    question: "¿Ofrecéis servicio post-venta y mantenimiento?",
    answer: "Sí, contamos con un taller propio donde realizamos todo tipo de mantenimientos y reparaciones. Nuestros técnicos están especializados en todas las marcas que comercializamos y utilizamos recambios originales o de calidad equivalente.",
  },
];
