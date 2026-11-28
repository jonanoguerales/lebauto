// ViewModel de la ficha: lo que usan sus componentes y generateMetadata (no la fila de la BD).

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
  bodyType: string;
  environmentalTag: string;
  location?: string;
  electricRange?: number;
  batteryCapacity?: number;
  // Precio y financiación
  price: number;
  financePrice?: number;
  monthlyPrice?: number;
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
