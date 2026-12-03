import { Clock, MapPin, Phone } from "lucide-react";
import type { ContactDetail, ContactFaqItem } from "./contact.vm";

// Contenido estático de la página de contacto (AC-14): no hay datos remotos, por eso no hay container.

export const contactPhone = { label: "+34 91 234 56 78", href: "tel:+34912345678" };

export const contactEmailHref = "mailto:info@lebauto.com";

export const contactMapEmbedUrl =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d333.5164720776302!2d-6.03187583994248!3d37.31974455381533!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xd126d2ca25916d7%3A0x88d6b95ede3fa002!2sTalleres%20Antonio%20Casado!5e0!3m2!1ses!2ses!4v1741708735939!5m2!1ses!2ses";

export const contactDetails: ContactDetail[] = [
  {
    icon: MapPin,
    title: "Dirección",
    lines: ["Avenida de los Coches, 123", "28001 Madrid, España"],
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
    lines: ["Lunes a Viernes: 9:00 - 20:00", "Sábados: 10:00 - 14:00", "Domingos: Cerrado"],
  },
];

export const contactFaqItems: ContactFaqItem[] = [
  {
    question: "¿Cuál es el horario de apertura del concesionario?",
    answer: "Nuestro concesionario está abierto de lunes a viernes de 9:00 a 20:00 horas, los sábados de 10:00 a 14:00 horas. Los domingos permanecemos cerrados.",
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
    answer: "Todos nuestros vehículos de segunda mano incluyen una garantía mínima de 12 meses, ampliable a 24 meses. La garantía cubre las piezas y mano de obra en caso de avería mecánica o eléctrica.",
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
