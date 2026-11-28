// ViewModel de la ficha de cargador: lo que usan su componente y generateMetadata (no la fila de la BD).

export type ChargerDetailCategory = "home" | "community" | "business";

export interface ChargerDetail {
  name: string;
  brand?: string;
  category: ChargerDetailCategory;
  imageUrl?: string;
  description?: string;
  features: string[];
  // Precio
  priceEur: number;
  installationCostEur?: number;
  // Especificaciones técnicas
  powerKw: number;
  connectorType: string;
  efficiency?: number;
  dimensions?: string;
  weightKg?: number;
  warrantyYears?: number;
  compatibilityNotes?: string;
}
