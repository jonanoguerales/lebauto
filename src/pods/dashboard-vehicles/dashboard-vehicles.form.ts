import type { VehicleFormInput, VehicleFormValues } from "./dashboard-vehicles.schema";
import type { Car } from "./dashboard-vehicles.vm";

// Lógica pura del formulario de vehículos, sacada de `VehicleFormDialog.tsx` sin cambiar ningún valor.

function getEmptyVehicleFormValues(condition: string): VehicleFormInput {
  return {
    brand: "",
    model: "",
    variant: "",
    condition,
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
    images: [],
    features: [],
  };
}

/** Valores con los que se crea `useForm`. El efecto del diálogo los sustituye nada más montarse. */
export function getInitialVehicleFormValues(): VehicleFormInput {
  return getEmptyVehicleFormValues("Seminuevo");
}

/** Valores con los que el diálogo reinicia el formulario: los del coche que se edita o los de uno nuevo. */
export function getVehicleFormDefaults(vehicle: Car | null): VehicleFormInput {
  // Un coche nuevo empieza en "Nuevo", que no es ninguna opción del select (se conserva tal cual; ver PENDIENTES).
  if (!vehicle) return getEmptyVehicleFormValues("Nuevo");

  return {
    id: vehicle.id,
    brand: vehicle.brand || "",
    model: vehicle.model || "",
    variant: vehicle.variant || "",
    condition: vehicle.condition || "Nuevo",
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
    images: vehicle.images || [],
    features: vehicle.features || [],
  };
}

/** Coche que el diálogo entrega a `onSave`: de snake_case a camelCase y con id nuevo si es un alta. */
export function toVehicleSaveData(data: VehicleFormValues): Car {
  return {
    id: data.id || crypto.randomUUID(),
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
    images: data.images,
    features: data.features,
  };
}

/** Los campos de batería y carga solo se muestran para eléctricos e híbridos enchufables. */
export function hasElectricFields(fuel: string | undefined): boolean {
  return fuel === "Eléctrico" || fuel === "Híbrido enchufable";
}
