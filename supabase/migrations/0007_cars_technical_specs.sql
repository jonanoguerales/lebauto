-- 0007 · Datos técnicos de los coches: medidas, peso, maletero, depósito, prestaciones, consumo y CO2 (T-22g3, spec 001 AC-9).
-- La ficha los enseña tal cual y no estima ninguno: una columna a null es un dato que no se muestra.
-- Idempotente y solo aditiva: columnas nullable con su CHECK, y un relleno que no pisa nada ya guardado.
-- Sin políticas ni grants nuevos: los de 0002 son por tabla y cubren estas columnas (lectura pública, escritura solo
-- admin). Sin índices: el catálogo no filtra ni ordena por ellas.

alter table public.cars
  add column if not exists length_mm smallint check (length_mm between 1500 and 10000),
  add column if not exists width_mm smallint check (width_mm between 1000 and 3000),
  add column if not exists height_mm smallint check (height_mm between 800 and 4000),
  add column if not exists weight_kg smallint check (weight_kg between 300 and 10000),
  add column if not exists trunk_liters smallint check (trunk_liters between 0 and 20000),
  add column if not exists fuel_tank_liters numeric(4, 1) check (fuel_tank_liters > 0 and fuel_tank_liters <= 300),
  add column if not exists top_speed_kmh smallint check (top_speed_kmh between 20 and 600),
  add column if not exists acceleration_0_100 numeric(3, 1) check (acceleration_0_100 > 0),
  add column if not exists consumption_combined numeric(4, 1) check (consumption_combined >= 0 and consumption_combined <= 100),
  add column if not exists co2_g_km smallint check (co2_g_km between 0 and 1000),
  add column if not exists consumption_cycle text check (consumption_cycle in ('WLTP', 'NEDC', 'EPA'));

comment on column public.cars.width_mm is 'Anchura en mm, sin retrovisores';
comment on column public.cars.weight_kg is 'Peso en orden de marcha en kg, con conductor (75 kg)';
comment on column public.cars.fuel_tank_liters is 'Depósito de combustible en litros; null en los eléctricos';
comment on column public.cars.acceleration_0_100 is 'Aceleración de 0 a 100 km/h en segundos';
comment on column public.cars.consumption_combined is 'Consumo combinado: kWh/100 km si fuel = Eléctrico; l/100 km en el resto';
comment on column public.cars.co2_g_km is 'Emisiones combinadas de CO2 en g/km; 0 en los eléctricos';
comment on column public.cars.consumption_cycle is 'Ciclo de homologación de consumption_combined y co2_g_km';

-- ── Relleno de los 12 coches de demostración ─────────────────────────────────
-- Fichas publicadas de cada versión: las fuentes están en scripts/seed/car-specs.ts y seed-specs.test.ts comprueba que
-- los dos coinciden. coalesce conserva lo que ya hubiera; el where evita tocar la fila (updated_at) si no falta nada.
update public.cars as c
set
  length_mm = coalesce(c.length_mm, v.length_mm),
  width_mm = coalesce(c.width_mm, v.width_mm),
  height_mm = coalesce(c.height_mm, v.height_mm),
  weight_kg = coalesce(c.weight_kg, v.weight_kg),
  trunk_liters = coalesce(c.trunk_liters, v.trunk_liters),
  fuel_tank_liters = coalesce(c.fuel_tank_liters, v.fuel_tank_liters),
  top_speed_kmh = coalesce(c.top_speed_kmh, v.top_speed_kmh),
  acceleration_0_100 = coalesce(c.acceleration_0_100, v.acceleration_0_100),
  consumption_combined = coalesce(c.consumption_combined, v.consumption_combined),
  co2_g_km = coalesce(c.co2_g_km, v.co2_g_km),
  consumption_cycle = coalesce(c.consumption_cycle, v.consumption_cycle)
from (values
  -- Tesla Model 3 Gran Autonomía AWD 2021
  ('1b3715a1-1bf7-4cdd-ae44-0361e3c540f2'::uuid, 4694, 1849, 1443, 1919, 561, null::numeric, 233, 4.4, 14.7, 0, 'WLTP'),
  -- Tesla Model 3 Performance 2021
  ('3c2a9f4e-6b1d-4f7a-9e2c-5d8b0a1f6e31', 4694, 1849, 1443, 1919, 561, null, 261, 3.3, 16.5, 0, 'WLTP'),
  -- BMW i4 M50 2023
  ('2129ebb6-c3d3-4b99-94a9-709138263970', 4783, 1852, 1448, 2290, 470, null, 225, 3.9, 18.1, 0, 'WLTP'),
  -- BMW i4 M50 2022
  ('c5f8a2b7-9e1d-4a3c-b6f2-7d4e1a8c0b64', 4783, 1852, 1448, 2290, 470, null, 225, 3.9, 18.1, 0, 'WLTP'),
  -- Audi e-tron GT quattro 2022
  ('50e43470-9c4e-48da-b334-bc53a1b26b38', 4989, 1964, 1413, 2351, 405, null, 245, 4.1, 20.1, 0, 'WLTP'),
  -- Audi e-tron GT quattro 2024
  ('e8a1c5d3-7b2f-4c9e-8d6a-3f0b9e4c1a86', 4989, 1964, 1413, 2351, 405, null, 245, 4.1, 20.1, 0, 'WLTP'),
  -- Porsche Taycan 4S 2021
  ('8e53304a-fd0b-45d6-9f16-55e47d976b9e', 4963, 1966, 1379, 2215, 407, null, 250, 4.0, 21.0, 0, 'WLTP'),
  -- Porsche Taycan tracción trasera 2022
  ('d2b7e4a9-1f6c-4e8b-9a3d-6c1f8b2e5d75', 4963, 1966, 1395, 2125, 407, null, 230, 5.4, 20.1, 0, 'WLTP'),
  -- Audi A7 Sportback 3.0 TDI 245 CV 2014
  ('f981b658-af5b-44a0-89e4-76372c3b43d8', 4969, 1911, 1420, 1895, 535, 73, 250, 6.4, 5.9, 156, 'NEDC'),
  -- Audi A7 Sportback 3.0 TFSI 300 CV 2012
  ('f4c9b2e8-5a1d-4f3b-a7e6-1d8c2b9f0e97', 4969, 1911, 1420, 1860, 535, 65, 250, 5.6, 8.2, 190, 'NEDC'),
  -- Porsche 911 Turbo S (992) 2021
  ('7e4b1c9d-2a3f-4b8e-a1d6-9c0f3e5b7a42', 4535, 1900, 1303, 1715, 128, 67, 330, 2.7, 12.0, 271, 'WLTP'),
  -- Toyota Tacoma TRD Off-Road 2019
  ('a9d3e6f1-4c2b-4d7a-8f1e-2b6c9d0a3e53', 5392, 1910, 1793, null, null, 79.9, null, null, 11.8, 278, 'EPA')
) as v (id, length_mm, width_mm, height_mm, weight_kg, trunk_liters, fuel_tank_liters, top_speed_kmh, acceleration_0_100, consumption_combined, co2_g_km, consumption_cycle)
where c.id = v.id
  and (
    (c.length_mm is null and v.length_mm is not null)
    or (c.width_mm is null and v.width_mm is not null)
    or (c.height_mm is null and v.height_mm is not null)
    or (c.weight_kg is null and v.weight_kg is not null)
    or (c.trunk_liters is null and v.trunk_liters is not null)
    or (c.fuel_tank_liters is null and v.fuel_tank_liters is not null)
    or (c.top_speed_kmh is null and v.top_speed_kmh is not null)
    or (c.acceleration_0_100 is null and v.acceleration_0_100 is not null)
    or (c.consumption_combined is null and v.consumption_combined is not null)
    or (c.co2_g_km is null and v.co2_g_km is not null)
    or (c.consumption_cycle is null and v.consumption_cycle is not null)
  );
