import { expect, it, vi } from "vitest";
import type { Car } from "@/lib/definitions";

vi.mock("@/core/ai", () => ({ abortAfter: vi.fn(), getEmbedding: vi.fn() }));
vi.mock("@/core/supabase/server", () => ({ createClient: vi.fn() }));
vi.mock("@/core/auth/get-user", () => ({ getUser: vi.fn() }));
const { formatCarDocument } = await import("./carDocuments");

// T-24a · AC-21 (specs/001-lebauto.md): texto que se indexa de cada coche.
it("AC-21: el documento dice «IVA deducible.» solo si lo es", () => {
  const car = { brand: "Tesla", model: "Model 3", year: 2021, price: 33900, mileage: 61000, fuel: "Eléctrico", color: "Blanco" } as Car;
  expect(formatCarDocument({ ...car, ivaDeductible: true })).toContain("IVA deducible.");
  expect(formatCarDocument(car)).not.toContain("IVA");
});
