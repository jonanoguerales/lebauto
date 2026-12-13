import type { VehicleFormInput, VehicleFormValues } from "./dashboard-vehicles.schema";
import type { Car } from "./dashboard-vehicles.vm";

// Lógica pura del formulario de vehículos. Un alta empieza en «Seminuevo», la primera opción del select de estado.

function getEmptyVehicleFormValues(): VehicleFormInput {
  return {
    brand: "",
    model: "",
    variant: "",
    condition: "Seminuevo",
    price: 0,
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
    battery_capacity: 0,
    charging_time: 0,
    fast_charge: false,
    charging_port: "",
    iva_deductible: false,
    monthly_price: 0,
    finance_price: 0,
    description: "",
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
    price: vehicle.price || 0,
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
    battery_capacity: vehicle.batteryCapacity || 0,
    charging_time: vehicle.chargingTime || 0,
    fast_charge: vehicle.fastCharge || false,
    charging_port: vehicle.chargingPort || "",
    iva_deductible: vehicle.ivaDeductible || false,
    monthly_price: vehicle.monthlyPrice || 0,
    finance_price: vehicle.financePrice || 0,
    description: vehicle.description || "",
  };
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
    electricRange: data.electric_range,
    batteryCapacity: data.battery_capacity,
    chargingTime: data.charging_time,
    fastCharge: data.fast_charge,
    chargingPort: data.charging_port,
    ivaDeductible: data.iva_deductible,
    monthlyPrice: data.monthly_price,
    financePrice: data.finance_price,
    description: data.description,
    images: previous?.images ?? [],
    features: previous?.features ?? [],
  };
}

// Pestaña de cada campo que no está en «General»: al enviar con errores se abre la del primero.
const FIELD_TABS: Partial<Record<keyof VehicleFormInput, VehicleFormTab>> = {
  fuel: "technical", transmission: "technical", drivetrain: "technical", power: "technical",
  engine_displacement: "technical", electric_range: "technical", battery_capacity: "technical",
  charging_time: "technical", charging_port: "technical", fast_charge: "technical",
  price: "pricing", finance_price: "pricing", monthly_price: "pricing", iva_deductible: "pricing",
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

/** Los campos de batería y carga solo se muestran para eléctricos e híbridos enchufables. */
export function hasElectricFields(fuel: string | undefined): boolean {
  return fuel === "Eléctrico" || fuel === "Híbrido enchufable";
}
