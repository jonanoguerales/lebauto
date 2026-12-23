-- 0006 · Cuota mensual de los 12 coches de demostración calculada con la TAE orientativa (T-22g1, spec 001 AC-9).
-- Catálogo y portada leen cars.monthly_price; con esto coincide con la cuota de la ficha: 120 meses al 9,5 % TAE
-- sobre finance_price, en euros enteros (src/common/helpers/financing.ts). Los valores antiguos eran inventados.
-- Solo toca esos 12 coches y solo si conservan la cuota antigua del seed: no pisa cambios hechos desde el dashboard
-- y reaplicarla no cambia nada. scripts/seed/seed-financing.test.ts comprueba que seed, migración y fórmula coinciden.

update public.cars as c
set monthly_price = v.new_price
from (values
  ('1b3715a1-1bf7-4cdd-ae44-0361e3c540f2'::uuid, 429, 393),
  ('2129ebb6-c3d3-4b99-94a9-709138263970'::uuid, 799, 769),
  ('50e43470-9c4e-48da-b334-bc53a1b26b38'::uuid, 1099, 1036),
  ('8e53304a-fd0b-45d6-9f16-55e47d976b9e'::uuid, 1149, 1061),
  ('f981b658-af5b-44a0-89e4-76372c3b43d8'::uuid, 329, 266),
  ('3c2a9f4e-6b1d-4f7a-9e2c-5d8b0a1f6e31'::uuid, 459, 419),
  ('7e4b1c9d-2a3f-4b8e-a1d6-9c0f3e5b7a42'::uuid, 2890, 2837),
  ('a9d3e6f1-4c2b-4d7a-8f1e-2b6c9d0a3e53'::uuid, 589, 533),
  ('c5f8a2b7-9e1d-4a3c-b6f2-7d4e1a8c0b64'::uuid, 719, 680),
  ('d2b7e4a9-1f6c-4e8b-9a3d-6c1f8b2e5d75'::uuid, 999, 929),
  ('e8a1c5d3-7b2f-4c9e-8d6a-3f0b9e4c1a86'::uuid, 1290, 1246),
  ('f4c9b2e8-5a1d-4f3b-a7e6-1d8c2b9f0e97'::uuid, 289, 228)
) as v (id, old_price, new_price)
where c.id = v.id
  and c.monthly_price = v.old_price;
