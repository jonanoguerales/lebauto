import { Battery, FileCheck, FileSpreadsheet, FileText, ShieldCheck, Zap } from "lucide-react";
import type {
  HomeBrand,
  HomeCategory,
  HomeHeroHighlight,
  HomeHeroLink,
  HomeLocation,
  HomeSubsidy,
  HomeTestimonial,
} from "./home.vm";

// Contenido estático de la portada. Los coches y cargadores se cargan aparte (hoy en el cliente; T-10c).

export const heroLinks: HomeHeroLink[] = [
  { href: "/coches-segunda-mano", label: "Comprar", ariaLabel: "Ver catálogo de coches de segunda mano" },
  { href: "/gestion-de-venta", label: "Vender", ariaLabel: "Vender tu coche" },
  { href: "/renting", label: "Renting", ariaLabel: "Ver opciones de renting" },
];

export const heroHighlights: HomeHeroHighlight[] = [
  { icon: Zap, title: "Carga inteligente", description: "Soluciones de carga para tu hogar o negocio" },
  { icon: Battery, title: "Autonomía extendida", description: "Vehículos con hasta 600km de autonomía" },
  { icon: ShieldCheck, title: "Garantía completa", description: "Todos nuestros vehículos con garantía extendida" },
];

export const sellYourCarBenefits: string[] = [
  "Valoración gratuita de tu vehículo",
  "Gestión completa de la documentación",
  "Pago inmediato y seguro",
  "Sin complicaciones ni intermediarios",
  "Nos encargamos de todo el proceso",
];

export const brands: HomeBrand[] = [
  { name: "Tesla", logo: "/logos-coches/tesla-logo.png" },
  { name: "Volkswagen", logo: "/logos-coches/vw-logo.png" },
  { name: "BMW", logo: "/logos-coches/bmw-logo.png" },
  { name: "Audi", logo: "/logos-coches/audi-logo.png" },
  { name: "Jaguar", logo: "/logos-coches/jaguar-logo.png" },
  { name: "Porsche", logo: "/logos-coches/porsche-logo.png" },
  { name: "Renault", logo: "/logos-coches/renault-logo.png" },
  { name: "Peugeot", logo: "/logos-coches/peugeot-logo.png" },
  { name: "Mercedes Benz", logo: "/logos-coches/mercedes-logo.png" },
  { name: "Ford", logo: "/logos-coches/ford-logo.png" },
  { name: "Land Rover", logo: "/logos-coches/land-rover-logo.png" },
  { name: "Toyota", logo: "/logos-coches/toyota-logo.png" },
];

// Solo las categorías con destino real (AC-34): Km0 y Ocasión filtran el catálogo por estado (`condition`, con el
// valor exacto que lee `parseCatalogUrl`, codificado como lo haría `URLSearchParams`). Furgonetas y Caravanas no
// vuelven porque el catálogo no tiene esas carrocerías ni datos para ellas.
export const categories: HomeCategory[] = [
  {
    name: "Eléctricos",
    href: "/coches-segunda-mano?fuel=El%C3%A9ctrico",
    image: { src: "/seccion-categorias/electrico-img.png", width: 120, height: 80 },
  },
  {
    name: "Km0",
    href: "/coches-segunda-mano?condition=KM0",
    image: { src: "/seccion-categorias/km0-img.png", width: 140, height: 86 },
  },
  {
    name: "Ocasión",
    href: "/coches-segunda-mano?condition=Ocasi%C3%B3n",
    image: { src: "/seccion-categorias/ocasion-img.png", width: 130, height: 77 },
  },
  {
    name: "Cargadores",
    href: "/cargadores",
    image: { src: "/seccion-categorias/cargador-img.png", width: 70, height: 105 },
  },
];

// Sin importes, porcentajes ni nombres de programas con edición (AC-35): cambian con la normativa, así que se
// describen los tipos de ayuda y el detalle se consulta en /contacto.
export const subsidies: HomeSubsidy[] = [
  {
    icon: FileCheck,
    title: "Ayudas estatales a la compra",
    description:
      "Programas públicos de incentivos a la movilidad eléctrica que pueden reducir el precio de tu vehículo.",
    tone: "blue",
  },
  {
    icon: FileSpreadsheet,
    title: "Ventajas fiscales",
    description: "Deducciones y bonificaciones para particulares y autónomos según la normativa vigente.",
    tone: "purple",
  },
  {
    icon: FileText,
    title: "Ayudas locales",
    description:
      "Bonificaciones en el impuesto de circulación y aparcamiento en zonas reguladas, según tu municipio.",
    tone: "green",
  },
];

export const testimonials: HomeTestimonial[] = [
  {
    id: 1,
    name: "Ana Martínez",
    position: "Empresaria",
    quote:
      "El servicio de LEBAUTO ha sido excepcional. Me asesoraron perfectamente y encontré el Tesla Model 3 que buscaba a un precio inmejorable.",
    avatar: "https://randomuser.me/api/portraits/women/32.jpg",
    rating: 5,
  },
  {
    id: 2,
    name: "Carlos Rodríguez",
    position: "Ingeniero",
    quote:
      "Gracias a LEBAUTO, el proceso de cambiar a un vehículo eléctrico fue mucho más sencillo de lo que esperaba. Su asesoramiento con los cargadores fue clave.",
    avatar: "https://randomuser.me/api/portraits/men/45.jpg",
    rating: 5,
  },
  {
    id: 3,
    name: "Laura Sánchez",
    position: "Médico",
    quote:
      "Increíble experiencia con LEBAUTO. No solo me ayudaron a encontrar mi coche ideal, sino que también me asesoraron sobre las ayudas disponibles.",
    avatar: "https://randomuser.me/api/portraits/women/64.jpg",
    rating: 4,
  },
];

export const locations: HomeLocation[] = [
  {
    id: 1,
    city: "Madrid",
    phone: "+34 919 49 48 25",
    address: "Calle Límite 16",
    addressLine2: "Torrejón de Ardoz",
    hours: ["Lunes a viernes de 9:00 a 20:00"],
    hoursWeekend: ["Sábados de 10:00 a 14:00 y 16:00 a 20:00"],
  },
  {
    id: 2,
    city: "Barcelona",
    phone: "+34 932 71 33 33",
    address: "Calle Binéfar número 21-25",
    addressLine2: "Barcelona",
    hours: ["Lunes a viernes de 9:00 a 21:00"],
    hoursWeekend: ["Sábados de 10:00 a 14:00 y 16:00 a 21:00"],
  },
  {
    id: 3,
    city: "Valencia",
    phone: "+34 963 22 44 55",
    address: "Avenida del Puerto 45",
    addressLine2: "Valencia",
    hours: ["Lunes a viernes de 9:00 a 20:00"],
    hoursWeekend: ["Sábados de 10:00 a 14:00"],
  },
  {
    id: 4,
    city: "Sevilla",
    phone: "+34 954 33 22 11",
    address: "Calle Luis Montoto 102",
    addressLine2: "Sevilla",
    hours: ["Lunes a viernes de 9:30 a 20:30"],
    hoursWeekend: ["Sábados de 10:00 a 14:00"],
  },
  {
    id: 5,
    city: "Bilbao",
    phone: "+34 944 27 88 99",
    address: "Gran Vía Don Diego López de Haro 33",
    addressLine2: "Bilbao",
    hours: ["Lunes a viernes de 9:00 a 20:00"],
    hoursWeekend: ["Sábados de 10:00 a 14:00"],
  },
];

// Datos estructurados de la organización (de ejemplo hasta la Fase 5, que los sacará de datos reales).
export const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Lebauto",
  description:
    "Concesionario de Coches Eléctricos y de Segunda Mano. Especialistas en vehículos eléctricos de segunda mano, km0 y nuevos. Ofrecemos soluciones de carga, financiación especializada y asesoramiento en ayudas y subvenciones para la movilidad sostenible.",
  url: "https://lebauto.vercel.app",
  telephone: "+34912345678",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Avenida de los Coches, 123",
    addressLocality: "Madrid",
    postalCode: "28001",
    addressCountry: "ES",
  },
  geo: { "@type": "GeoCoordinates", latitude: "40.4168", longitude: "-3.7038" },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "09:00",
      closes: "20:00",
    },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "10:00", closes: "14:00" },
  ],
  sameAs: ["https://www.facebook.com/lebauto", "https://www.instagram.com/lebauto", "https://twitter.com/lebauto"],
};
