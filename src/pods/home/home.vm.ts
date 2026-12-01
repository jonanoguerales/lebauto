import type { LucideIcon } from "lucide-react";
import type { Route } from "next";
import type { CarCardGridData } from "@/common/components/CarCardGrid";
import type { ChargerCardData } from "@/common/components/ChargerCard";

export interface HomeHeroLink {
  href: Route;
  label: string;
  ariaLabel: string;
}

export interface HomeHeroHighlight {
  icon: LucideIcon;
  title: string;
  description: string;
}

/** Categoría de la portada: enlace a una ruta que existe y dibujo decorativo de public/ con su tamaño real. */
export interface HomeCategory {
  name: string;
  href: Route;
  image: { src: string; width: number; height: number };
}

/** Ayuda o subvención de la portada; `tone` elige la paleta de la tarjeta. */
export interface HomeSubsidy {
  icon: LucideIcon;
  title: string;
  description: string;
  tone: "blue" | "green" | "purple";
}

export interface HomeBrand {
  name: string;
  /** Ruta del logo dentro de public/. */
  logo: string;
}

export interface HomeTestimonial {
  id: number;
  name: string;
  position: string;
  quote: string;
  avatar: string;
  /** Valoración de 0 a 5 estrellas. */
  rating: number;
}

export interface HomeLocation {
  id: number;
  city: string;
  phone: string;
  address: string;
  addressLine2: string;
  hours: string[];
  hoursWeekend: string[];
}

/** Coche eléctrico de la portada: el contrato de CarCardGrid más el id para las claves de la lista. */
export type HomeElectricVehicle = CarCardGridData & { id: string };

/** Cargador de la portada: el contrato de ChargerCard. */
export type HomeCharger = ChargerCardData;
