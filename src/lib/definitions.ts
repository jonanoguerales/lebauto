export interface Car {
  id: string;
  brand: string;
  model: string;
  variant?: string;
  condition: string;
  price: number;
  location?: string;
  year: number;
  mileage: number;
  bodyType: string;
  fuel: string;
  transmission: string;
  environmentalTag: string;
  drivetrain?: string;
  power?: number;
  engineDisplacement?: number;
  color: string;
  doors: number;
  seats: number;
  electricRange?: number;
  batteryCapacity?: number;
  chargingTime?: number;
  fastCharge?: boolean;
  chargingPort?: string;
  images: string[];
  ivaDeductible?: boolean;
  monthlyPrice?: number;
  financePrice?: number;
  features?: string[];
  description?: string;
  slug?: string;
  dealership_name?: string; // Nombre específico del concesionario
  dealership_address?: string; // Dirección completa del concesionario
  latitude?: number;          // Para el mapa
  longitude?: number;         // Para el mapa
  dealership_hours_weekdays?: string;
  dealership_hours_saturday?: string;
  dealership_hours_sunday_status?: "Abierto" | "Cerrado" | string; // ej. "Cerrado" o "10:00 a 13:00"
  dealership_phone?: string;
}

/**
 * Fila de la tabla `public.cars` tal y como la devuelve Supabase (snake_case).
 * Las columnas sin `not null` en `supabase/migrations/0001_schema.sql` llegan como `null`.
 */
export interface CarRow {
  id: string;
  brand: string;
  model: string;
  variant: string | null;
  condition: string;
  price: number;
  location: string | null;
  year: number;
  mileage: number;
  body_type: string;
  fuel: string;
  transmission: string;
  environmental_tag: string;
  drivetrain: string | null;
  power: number | null;
  engine_displacement: number | null;
  color: string;
  doors: number;
  seats: number;
  electric_range: number | null;
  battery_capacity: number | null;
  charging_time: number | null;
  fast_charge: boolean;
  charging_port: string | null;
  iva_deductible: boolean;
  monthly_price: number | null;
  finance_price: number | null;
  description: string | null;
  slug: string | null;
  // Datos técnicos (migración 0007).
  length_mm: number | null;
  width_mm: number | null;
  height_mm: number | null;
  weight_kg: number | null;
  trunk_liters: number | null;
  fuel_tank_liters: number | null;
  top_speed_kmh: number | null;
  acceleration_0_100: number | null;
  consumption_combined: number | null;
  co2_g_km: number | null;
  consumption_cycle: "WLTP" | "NEDC" | "EPA" | null;
  // Concesionario de la ficha.
  dealership_name: string | null;
  dealership_address: string | null;
  dealership_phone: string | null;
  dealership_hours_weekdays: string | null;
  dealership_hours_saturday: string | null;
  dealership_hours_sunday_status: string | null;
  latitude: number | null;
  longitude: number | null;
}

/** Fila de `cars` con sus imágenes y características ya resueltas. */
export type CarRowWithRelations = CarRow & {
  images: string[];
  features?: string[];
};

export interface CarImage {
  id: string;
  car_id: string;
  image_url: string;
  created_at?: string;
}

export interface Feature {
  id: string;
  name: string;
}

export interface CarFeature {
  car_id: string;
  feature_id: string;
}

export type ContactFormState = {
  success: boolean | null;
  message: string;
  errors: {
    name?: string[];
    surnames?: string[];
    email?: string[];
    phone?: string[];
    message?: string[];
  };
  submitting: boolean;
};

export interface Charger {
  id: string;
  name: string;
  brand?: string;
  power_kw: number;
  connector_type: string;
  price_eur: number;
  installation_cost_eur?: number;
  features?: string[];
  description?: string;
  image_url?: string;
  category: "home" | "community" | "business";
  slug?: string;
  efficiency?: number;
  dimensions?: string;
  weight_kg?: number;
  warranty_years?: number;
  compatibility_notes?: string;
  created_at?: string;
}

export type ChargerFormValues = {
  id?: string;
  name: string;
  brand?: string;
  power_kw: number;
  connector_type: string;
  price_eur: number;
  installation_cost_eur?: number;
  features?: string[];
  description?: string;
  image_url?: string;
  category: "home" | "community" | "business";
  efficiency?: number;
  dimensions?: string;
  weight_kg?: number;
  warranty_years?: number;
  compatibility_notes?: string;
};
