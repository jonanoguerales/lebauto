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

/**
 * Filtros tal y como llegan en la URL del catálogo: texto separado por comas (marcas, modelos…) o
 * números aún sin convertir (precio, año, km); puertas y plazas ya convertidos a número.
 */
export interface CatalogUrlFilters {
  brand?: string;
  model?: string;
  fuel?: string;
  color?: string;
  location?: string;
  bodyType?: string;
  minPrice?: string;
  maxPrice?: string;
  minYear?: string;
  maxYear?: string;
  minKm?: string;
  maxKm?: string;
  doorFrom?: number;
  doorTo?: number;
  seatFrom?: number;
  seatTo?: number;
}

/** Filtros activos en el cliente (store del catálogo). */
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
  | "drivetrain";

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

export interface FilterStateStore {
  filters: FiltersData;
  filteredCars: CatalogCar[];
  allCars: CatalogCar[];
  isLoading: boolean;
  getActiveFiltersCount: () => number;
  // setFilter recibe la clave y el valor (string o number)
  setFilter: (key: FilterKey, value: string | number) => void;
  // removeFilter: clave y valor string (en caso de arrays). Si es numérico, se ignora el value.
  removeFilter: (key: FilterKey, value?: string) => void;
  clearFilters: () => void;
  setFilteredCars: (cars: CatalogCar[]) => void;
  setAllCars: (cars: CatalogCar[]) => void;
  setIsLoading: (isLoading: boolean) => void;
  applyFilters: () => void;
}
