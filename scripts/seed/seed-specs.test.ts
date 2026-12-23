import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CAR_SPECS } from "./car-specs";
import { BACKUP_CARS } from "./cars-backup";
import { LOCAL_CARS } from "./cars-local";
import { buildCarRow } from "./seed-lib";

// T-22g3 · 001 AC-9: los datos técnicos del seed y los que rellena la migración 0007 son los mismos.
const CARS = [...BACKUP_CARS, ...LOCAL_CARS];
const MIGRATION = path.join(process.cwd(), "supabase", "migrations", "0007_cars_technical_specs.sql");
const sql = readFileSync(MIGRATION, "utf8").replace(/--[^\n]*/g, "");

const columns = (sql.match(/\) as v \(id, ([^)]+)\)/)?.[1] ?? "").split(",").map((column) => column.trim());
const parseValue = (raw: string) => {
  const value = raw.trim().replace(/::\w+$/, "");
  if (value === "null") return null;
  return value.startsWith("'") ? value.slice(1, -1) : Number(value);
};
const migrated = new Map(
  [...sql.matchAll(/\('([0-9a-f-]{36})'(?:::uuid)?, ([^)]+)\)/g)].map(([, id, values]) => [
    id,
    Object.fromEntries(values.split(",").map((value, index) => [columns[index], parseValue(value)])),
  ]),
);

describe("001 · AC-9 · datos técnicos: seed = migración 0007", () => {
  it("los dos cubren exactamente los coches de demostración", () => {
    const ids = CARS.map((car) => car.id).sort();
    expect(Object.keys(CAR_SPECS).sort()).toEqual(ids);
    expect([...migrated.keys()].sort()).toEqual(ids);
  });

  it.each(CARS.map((car) => [`${car.brand} ${car.model} ${car.variant} ${car.year}`, car] as const))("%s", (_name, car) => {
    expect(migrated.get(car.id)).toEqual(CAR_SPECS[car.id]);
    expect(buildCarRow(car)).toMatchObject(CAR_SPECS[car.id]);
  });

  it("eléctricos sin depósito y con 0 g/km; el resto, con depósito y CO2", () => {
    for (const car of CARS) {
      const { fuel_tank_liters, co2_g_km } = CAR_SPECS[car.id];
      if (car.fuel === "Eléctrico") expect([fuel_tank_liters, co2_g_km]).toEqual([null, 0]);
      else expect(Math.min(fuel_tank_liters ?? 0, co2_g_km ?? 0)).toBeGreaterThan(0);
    }
  });

  it("la migración solo añade columnas nullable y solo rellena lo que siga a null", () => {
    const added = [...sql.matchAll(/add column if not exists (\w+)([^\n]*)/g)];
    expect(added.map(([, column]) => column)).toEqual(columns);
    for (const [, , definition] of added) {
      expect(definition).toMatch(/check \(/);
      expect(definition).not.toMatch(/not null|default/);
    }
    expect(sql).not.toMatch(/\bdrop\b|\bdelete\b|add column (?!if not exists)/i);
    for (const column of columns) expect(sql).toContain(`${column} = coalesce(c.${column}, v.${column})`);
  });
});
