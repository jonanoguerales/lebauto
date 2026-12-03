import type { LucideIcon } from "lucide-react";

export interface ContactFaqItem {
  question: string;
  answer: string;
}

/** Dato de contacto del bloque «Ven a conocernos»: cada línea se pinta separada por un salto. */
export interface ContactDetail {
  icon: LucideIcon;
  title: string;
  lines: string[];
  /** Si existe, la única línea se pinta como enlace (p. ej. `tel:`). */
  href?: string;
}
