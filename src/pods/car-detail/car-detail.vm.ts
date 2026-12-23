// ViewModel de la ficha: lo que usan sus componentes y generateMetadata (no la fila de la BD).

/** Ciclo de homologación del consumo y las emisiones. */
export type ConsumptionCycle = "WLTP" | "NEDC" | "EPA";

export interface CarDetail {
  slug?: string;
  brand: string;
  model: string;
  variant?: string;
  condition: string;
  description?: string;
  images: string[];
  features: string[];
  // Datos principales y técnicos
  year: number;
  mileage: number;
  fuel: string;
  power?: number;
  transmission: string;
  color: string;
  doors: number;
  environmentalTag: string;
  location?: string;
  // Ficha técnica publicada de la versión: el dato ausente no se muestra, nunca se estima (AC-9, T-22g3)
  lengthMm?: number;
  widthMm?: number;
  heightMm?: number;
  weightKg?: number;
  trunkLiters?: number;
  fuelTankLiters?: number;
  topSpeedKmh?: number;
  acceleration0To100?: number;
  consumptionCombined?: number;
  co2GKm?: number;
  consumptionCycle?: ConsumptionCycle;
  // Precio y financiación
  price: number;
  financePrice?: number;
  ivaDeductible: boolean;
  // Concesionario y mapa
  dealershipName?: string;
  dealershipAddress?: string;
  dealershipPhone?: string;
  dealershipHoursWeekdays?: string;
  dealershipHoursSaturday?: string;
  dealershipHoursSundayStatus?: string;
  latitude?: number;
  longitude?: number;
}
