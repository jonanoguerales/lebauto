import { Battery, FileCheck, FileSpreadsheet, FileText, ShieldCheck, Zap } from "lucide-react";
import type {
  HomeBrand,
  HomeCategory,
  HomeHeroHighlight,
  HomeHeroLink,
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
