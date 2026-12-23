import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { calculateMonthlyPayment, CARD_FINANCING_MONTHS, getFinancedAmount } from "../../src/common/helpers/financing";
import { BACKUP_CARS } from "./cars-backup";
import { LOCAL_CARS } from "./cars-local";

// T-22g1 · 001 AC-9: catálogo y portada leen `monthly_price` de la base de datos; tiene que ser la cuota de la ficha.
const CARS = [...BACKUP_CARS, ...LOCAL_CARS];
const MIGRATION = path.join(process.cwd(), "supabase", "migrations", "0006_demo_cars_monthly_price.sql");
const sql = readFileSync(MIGRATION, "utf8");
const migrated = new Map(
  [...sql.matchAll(/\('([0-9a-f-]{36})'(?:::uuid)?, (\d+), (\d+)\)/g)].map(([, id, oldPrice, newPrice]) => [
    id,
    { oldPrice: Number(oldPrice), newPrice: Number(newPrice) },
  ]),
);

describe("001 · AC-9 · cuota guardada = cuota calculada", () => {
  it.each(CARS.map((car) => [`${car.brand} ${car.model} ${car.variant}`, car] as const))("%s", (_name, car) => {
    const payment = calculateMonthlyPayment(
      getFinancedAmount({ price: car.price, financePrice: car.finance_price }),
      CARD_FINANCING_MONTHS,
    );
    expect(car.monthly_price).toBe(payment);
    expect(migrated.get(car.id)?.newPrice).toBe(payment);
  });

  it("la migración 0006 solo toca los coches de demo y solo si conservan la cuota antigua", () => {
    expect([...migrated.keys()].sort()).toEqual(CARS.map((car) => car.id).sort());
    expect(sql).toMatch(/where c\.id = v\.id\s+and c\.monthly_price = v\.old_price;/);
    for (const { oldPrice, newPrice } of migrated.values()) expect(oldPrice).not.toBe(newPrice);
  });
});
