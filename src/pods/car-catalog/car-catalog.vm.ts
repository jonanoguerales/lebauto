// ViewModel del catálogo: lo que necesitan las tarjetas, los filtros y el orden (no la fila de la BD).

export interface CatalogCar {
  id: string;
  slug?: string;
  brand: string;
  model: string;
  variant?: string;
  condition: string;
  price: number;
  financePrice?: number;
  monthlyPrice?: number;
  ivaDeductible?: boolean;
  images: string[];
  year: number;
  mileage: number;
  power?: number;
  engineDisplacement?: number;
  fuel: string;
  bodyType: string;
  transmission: string;
  environmentalTag: string;
  drivetrain?: string;
  color: string;
  location?: string;
  doors: number;
  seats: number;
}

/** Filtros activos del catálogo, leídos de la URL (`parseCatalogUrl`). */
export interface FiltersData {
  brand?: string[];
  model?: string[];
  fuel?: string[];
  location?: string[];
  color?: string[];
  bodyType?: string[];
  transmission?: string[];
  environmentalTag?: string[];
  drivetrain?: string[];
  condition?: string[];
  minPower?: number;
  maxPower?: number;
  minEngineDisplacement?: number;
  maxEngineDisplacement?: number;
  doorFrom?: number;
  doorTo?: number;
  seatFrom?: number;
  seatTo?: number;
  minPrice?: number;
  maxPrice?: number;
  minYear?: number;
  maxYear?: number;
  minKm?: number;
  maxKm?: number;
}

// Claves que son array de string
export type ArrayFilterKey =
  | "brand"
  | "model"
  | "fuel"
  | "location"
  | "color"
  | "bodyType"
  | "transmission"
  | "environmentalTag"
  | "drivetrain"
  | "condition";

// Claves que son numéricas
export type NumberFilterKey =
  | "minPrice"
  | "maxPrice"
  | "minYear"
  | "maxYear"
  | "minKm"
  | "maxKm"
  | "doorFrom"
  | "doorTo"
  | "seatFrom"
  | "seatTo"
  | "minPower"
  | "maxPower"
  | "minEngineDisplacement"
  | "maxEngineDisplacement";

export type FilterKey = ArrayFilterKey | NumberFilterKey;
