import { formatDecimalInput, parseDecimalInput } from "@/common/helpers/decimal-input";
import {
  calculateMonthlyPayment,
  CARD_FINANCING_MONTHS,
  getFinancedAmount,
} from "@/common/helpers/financing";
import type { VehicleFormInput, VehicleFormValues } from "./dashboard-vehicles.schema";
import type { Car } from "./dashboard-vehicles.vm";

// Lógica pura del formulario de vehículos. Un alta empieza en «Seminuevo», la primera opción del select de estado.

function getEmptyVehicleFormValues(): VehicleFormInput {
  return {
    brand: "",
    model: "",
    variant: "",
    condition: "Seminuevo",
    price: "0",
    location: "",
    year: new Date().getFullYear(),
    mileage: 0,
    body_type: "",
    fuel: "",
    transmission: "",
    environmental_tag: "",
    drivetrain: "",
    power: 0,
    engine_displacement: 0,
    color: "",
    doors: 5,
    seats: 5,
    electric_range: 0,
    battery_capacity: "0",
    charging_time: "0",
    fast_charge: false,
    charging_port: "",
    iva_deductible: false,
    finance_price: "0",
    description: "",
    length_mm: "",
    width_mm: "",
    height_mm: "",
    weight_kg: "",
    trunk_liters: "",
    fuel_tank_liters: "",
    top_speed_kmh: "",
    acceleration_0_100: "",
    consumption_combined: "",
    co2_g_km: "",
    consumption_cycle: "",
  };
}

/** Valores con los que se monta el formulario: los del coche que se edita o los de uno nuevo. */
export function getVehicleFormDefaults(vehicle: Car | null): VehicleFormInput {
  if (!vehicle) return getEmptyVehicleFormValues();

  return {
    brand: vehicle.brand || "",
    model: vehicle.model || "",
    variant: vehicle.variant || "",
    condition: vehicle.condition || "Seminuevo",
    price: formatDecimalInput(vehicle.price || 0),
    location: vehicle.location || "",
    year: vehicle.year || new Date().getFullYear(),
    mileage: vehicle.mileage || 0,
    body_type: vehicle.bodyType || "",
    fuel: vehicle.fuel || "",
    transmission: vehicle.transmission || "",
    environmental_tag: vehicle.environmentalTag || "",
    drivetrain: vehicle.drivetrain || "",
    power: vehicle.power || 0,
    engine_displacement: vehicle.engineDisplacement || 0,
    color: vehicle.color || "",
    doors: vehicle.doors || 5,
    seats: vehicle.seats || 5,
    electric_range: vehicle.electricRange || 0,
    battery_capacity: formatDecimalInput(vehicle.batteryCapacity || 0),
    charging_time: formatDecimalInput(vehicle.chargingTime || 0),
    fast_charge: vehicle.fastCharge || false,
    charging_port: vehicle.chargingPort || "",
    iva_deductible: vehicle.ivaDeductible || false,
    finance_price: formatDecimalInput(vehicle.financePrice || 0),
    description: vehicle.description || "",
    length_mm: formatDecimalInput(vehicle.lengthMm),
    width_mm: formatDecimalInput(vehicle.widthMm),
    height_mm: formatDecimalInput(vehicle.heightMm),
    weight_kg: formatDecimalInput(vehicle.weightKg),
    trunk_liters: formatDecimalInput(vehicle.trunkLiters),
    fuel_tank_liters: formatDecimalInput(vehicle.fuelTankLiters),
    top_speed_kmh: formatDecimalInput(vehicle.topSpeedKmh),
    acceleration_0_100: formatDecimalInput(vehicle.acceleration0To100),
    consumption_combined: formatDecimalInput(vehicle.consumptionCombined),
    co2_g_km: formatDecimalInput(vehicle.co2GKm),
    consumption_cycle: vehicle.consumptionCycle ?? "",
  };
}

/**
 * Cuota mensual (AC-9) con la fórmula de la ficha: sobre el precio financiado o, si es 0 o falta, el precio. La guardan las
 * acciones y la enseña el formulario mientras se escribe, así que admite también el texto de los campos a medias.
 */
export function getMonthlyPayment(prices: { price: unknown; finance_price?: unknown }): number {
  const [price, financePrice] = [prices.price, prices.finance_price].map((value) => Number(parseDecimalInput(value, 0)) || 0);
  const amount = getFinancedAmount({ price, financePrice });
  return calculateMonthlyPayment(amount, CARD_FINANCING_MONTHS);
}

/**
 * Fila que la tabla muestra mientras el servidor guarda: los valores del formulario en camelCase sobre el coche
 * que se edita (conserva slug, imágenes y características, que el formulario no cambia) o con un id temporal.
 */
export function toOptimisticVehicle(data: VehicleFormValues, id: string, previous: Car | null): Car {
  return {
    ...previous,
    id,
    brand: data.brand,
    model: data.model,
    variant: data.variant,
    condition: data.condition,
    price: data.price,
    location: data.location,
    year: data.year,
    mileage: data.mileage,
    bodyType: data.body_type || "",
    fuel: data.fuel,
    transmission: data.transmission || "",
    environmentalTag: data.environmental_tag || "",
    drivetrain: data.drivetrain,
    power: data.power,
    engineDisplacement: data.engine_displacement,
    color: data.color,
    doors: data.doors,
    seats: data.seats,
    electricRange: data.electric_range ?? undefined,
    batteryCapacity: data.battery_capacity ?? undefined,
    chargingTime: data.charging_time ?? undefined,
    fastCharge: data.fast_charge,
    chargingPort: data.charging_port ?? undefined,
    ivaDeductible: data.iva_deductible,
    monthlyPrice: getMonthlyPayment(data),
    financePrice: data.finance_price,
    description: data.description,
    lengthMm: data.length_mm ?? undefined,
    widthMm: data.width_mm ?? undefined,
    heightMm: data.height_mm ?? undefined,
    weightKg: data.weight_kg ?? undefined,
    trunkLiters: data.trunk_liters ?? undefined,
    fuelTankLiters: data.fuel_tank_liters ?? undefined,
    topSpeedKmh: data.top_speed_kmh ?? undefined,
    acceleration0To100: data.acceleration_0_100 ?? undefined,
    consumptionCombined: data.consumption_combined ?? undefined,
    co2GKm: data.co2_g_km ?? undefined,
    consumptionCycle: data.consumption_cycle ?? undefined,
    images: previous?.images ?? [],
    features: previous?.features ?? [],
  };
}

// Pestaña de cada campo que no está en «General»: al enviar con errores se abre la del primero.
const FIELD_TABS: Partial<Record<keyof VehicleFormInput, VehicleFormTab>> = {
  fuel: "technical", transmission: "technical", drivetrain: "technical", power: "technical",
  engine_displacement: "technical", electric_range: "technical", battery_capacity: "technical",
  charging_time: "technical", charging_port: "technical", fast_charge: "technical",
  length_mm: "technical", width_mm: "technical", height_mm: "technical", weight_kg: "technical",
  trunk_liters: "technical", fuel_tank_liters: "technical", top_speed_kmh: "technical", acceleration_0_100: "technical",
  consumption_combined: "technical", co2_g_km: "technical", consumption_cycle: "technical",
  price: "pricing", finance_price: "pricing", iva_deductible: "pricing",
  description: "description",
};
export const VEHICLE_FORM_TABS = ["general", "technical", "pricing", "description"] as const;
export type VehicleFormTab = (typeof VEHICLE_FORM_TABS)[number];

/** Primera pestaña (en su orden) con un campo con error y ese campo, o null si no hay errores. */
export function firstInvalidField(fields: string[]): { tab: VehicleFormTab; field: keyof VehicleFormInput } | null {
  const located = fields.map((field) => ({
    field: field as keyof VehicleFormInput,
    tab: FIELD_TABS[field as keyof VehicleFormInput] ?? "general",
  }));
  for (const tab of VEHICLE_FORM_TABS) {
    const match = located.find((item) => item.tab === tab);
    if (match) return match;
  }
  return null;
}

// Sin espacios alrededor, mayúsculas ni tildes descompuestas: el combustible decide qué datos se borran al guardar.
const isFuel = (fuel: unknown, ...names: string[]) =>
  typeof fuel === "string" && names.includes(fuel.normalize("NFC").trim().toLowerCase());

/** Todos llevan depósito menos los eléctricos; decide si el formulario enseña el campo y si se guarda. */
export function hasFuelTank(fuel: unknown): boolean {
  return !isFuel(fuel, "eléctrico");
}

/** Batería y carga: solo eléctricos e híbridos enchufables. En los demás, ni se muestran ni se guardan. */
export function hasElectricFields(fuel: unknown): boolean {
  return isFuel(fuel, "eléctrico", "híbrido enchufable");
}
