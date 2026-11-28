import type { LucideIcon } from "lucide-react";
import type { Route } from "next";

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
