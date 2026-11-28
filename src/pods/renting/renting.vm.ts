import type { LucideIcon } from "lucide-react";

export type RentingEnvironmentalTag = "CERO" | "ECO";

export interface RentingOffer {
  id: number;
  brand: string;
  model: string;
  image: string;
  /** Cuota mensual en euros, IVA incluido. */
  fee: number;
  /** Duración del contrato en meses. */
  term: number;
  tag: RentingEnvironmentalTag;
}

export interface RentingFeature {
  icon: LucideIcon;
  title: string;
  description: string;
}

export interface RentingFaqItem {
  question: string;
  answer: string;
}
