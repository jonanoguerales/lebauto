/**
 * Datos técnicos de los coches del seed (spec 001, AC-9), por id. Son los de la ficha publicada de cada versión y los
 * mismos que rellena supabase/migrations/0007 (seed-specs.test.ts lo comprueba); `null` = sin dato o no aplica.
 * Peso en orden de marcha con conductor, anchura sin retrovisores y consumo en kWh/100 km (eléctricos) o l/100 km.
 */
type ConsumptionCycle = "WLTP" | "NEDC" | "EPA";

export interface CarSpecs {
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
  consumption_cycle: ConsumptionCycle | null;
}

export const CAR_SPECS: Record<string, CarSpecs> = {
  // Tesla Model 3 Gran Autonomía AWD 2021 · https://ev-database.org/car/1525
  "1b3715a1-1bf7-4cdd-ae44-0361e3c540f2": {
    length_mm: 4694, width_mm: 1849, height_mm: 1443, weight_kg: 1919, trunk_liters: 561,
    fuel_tank_liters: null, top_speed_kmh: 233, acceleration_0_100: 4.4, consumption_combined: 14.7,
    co2_g_km: 0, consumption_cycle: "WLTP",
  },
  // Tesla Model 3 Performance 2021 · https://ev-database.org/car/1322
  "3c2a9f4e-6b1d-4f7a-9e2c-5d8b0a1f6e31": {
    length_mm: 4694, width_mm: 1849, height_mm: 1443, weight_kg: 1919, trunk_liters: 561,
    fuel_tank_liters: null, top_speed_kmh: 261, acceleration_0_100: 3.3, consumption_combined: 16.5,
    co2_g_km: 0, consumption_cycle: "WLTP",
  },
  // BMW i4 M50 2023 · https://newsroom.bmwgroup.com/global/de/der-erste-bmw-i4, https://ev-database.org/car/1519, km77.com
  "2129ebb6-c3d3-4b99-94a9-709138263970": {
    length_mm: 4783, width_mm: 1852, height_mm: 1448, weight_kg: 2290, trunk_liters: 470,
    fuel_tank_liters: null, top_speed_kmh: 225, acceleration_0_100: 3.9, consumption_combined: 18.1,
    co2_g_km: 0, consumption_cycle: "WLTP",
  },
  // BMW i4 M50 2022 · las mismas que el i4 anterior
  "c5f8a2b7-9e1d-4a3c-b6f2-7d4e1a8c0b64": {
    length_mm: 4783, width_mm: 1852, height_mm: 1448, weight_kg: 2290, trunk_liters: 470,
    fuel_tank_liters: null, top_speed_kmh: 225, acceleration_0_100: 3.9, consumption_combined: 18.1,
    co2_g_km: 0, consumption_cycle: "WLTP",
  },
  // Audi e-tron GT quattro 2022 · audi-mediacenter.com (ficha del 16-10-2023), km77.com
  "50e43470-9c4e-48da-b334-bc53a1b26b38": {
    length_mm: 4989, width_mm: 1964, height_mm: 1413, weight_kg: 2351, trunk_liters: 405,
    fuel_tank_liters: null, top_speed_kmh: 245, acceleration_0_100: 4.1, consumption_combined: 20.1,
    co2_g_km: 0, consumption_cycle: "WLTP",
  },
  // Audi e-tron GT quattro 2024 · las mismas que el e-tron GT anterior
  "e8a1c5d3-7b2f-4c9e-8d6a-3f0b9e4c1a86": {
    length_mm: 4989, width_mm: 1964, height_mm: 1413, weight_kg: 2351, trunk_liters: 405,
    fuel_tank_liters: null, top_speed_kmh: 245, acceleration_0_100: 4.1, consumption_combined: 20.1,
    co2_g_km: 0, consumption_cycle: "WLTP",
  },
  // Porsche Taycan 4S 2021 · newsroom.porsche.com (PAG_TD_Taycan4S), adac.de
  "8e53304a-fd0b-45d6-9f16-55e47d976b9e": {
    length_mm: 4963, width_mm: 1966, height_mm: 1379, weight_kg: 2215, trunk_liters: 407,
    fuel_tank_liters: null, top_speed_kmh: 250, acceleration_0_100: 4, consumption_combined: 21,
    co2_g_km: 0, consumption_cycle: "WLTP",
  },
  // Porsche Taycan tracción trasera 2022 · newsroom.porsche.com, adac.de, https://ev-database.org/car/1393
  "d2b7e4a9-1f6c-4e8b-9a3d-6c1f8b2e5d75": {
    length_mm: 4963, width_mm: 1966, height_mm: 1395, weight_kg: 2125, trunk_liters: 407,
    fuel_tank_liters: null, top_speed_kmh: 230, acceleration_0_100: 5.4, consumption_combined: 20.1,
    co2_g_km: 0, consumption_cycle: "WLTP",
  },
  // Audi A7 Sportback 3.0 TDI 245 CV 2014 · km77.com, auto-data.net
  "f981b658-af5b-44a0-89e4-76372c3b43d8": {
    length_mm: 4969, width_mm: 1911, height_mm: 1420, weight_kg: 1895, trunk_liters: 535,
    fuel_tank_liters: 73, top_speed_kmh: 250, acceleration_0_100: 6.4, consumption_combined: 5.9,
    co2_g_km: 156, consumption_cycle: "NEDC",
  },
  // Audi A7 Sportback 3.0 TFSI 300 CV 2012 · km77.com, auto-data.net
  "f4c9b2e8-5a1d-4f3b-a7e6-1d8c2b9f0e97": {
    length_mm: 4969, width_mm: 1911, height_mm: 1420, weight_kg: 1860, trunk_liters: 535,
    fuel_tank_liters: 65, top_speed_kmh: 250, acceleration_0_100: 5.6, consumption_combined: 8.2,
    co2_g_km: 190, consumption_cycle: "NEDC",
  },
  // Porsche 911 Turbo S (992) 2021 · newsroom.porsche.com (dossier del 911 Turbo S), km77.com
  "7e4b1c9d-2a3f-4b8e-a1d6-9c0f3e5b7a42": {
    length_mm: 4535, width_mm: 1900, height_mm: 1303, weight_kg: 1715, trunk_liters: 128,
    fuel_tank_liters: 67, top_speed_kmh: 330, acceleration_0_100: 2.7, consumption_combined: 12,
    co2_g_km: 271, consumption_cycle: "WLTP",
  },
  // Toyota Tacoma TRD Off-Road 2019 · engage.toyota.com (sourcebook 2020, mismas medidas), fueleconomy.gov (vehículo 40732: 20 mpg, 448 g/milla)
  "a9d3e6f1-4c2b-4d7a-8f1e-2b6c9d0a3e53": {
    length_mm: 5392, width_mm: 1910, height_mm: 1793, weight_kg: null, trunk_liters: null,
    fuel_tank_liters: 79.9, top_speed_kmh: null, acceleration_0_100: null, consumption_combined: 11.8,
    co2_g_km: 278, consumption_cycle: "EPA",
  },
};
