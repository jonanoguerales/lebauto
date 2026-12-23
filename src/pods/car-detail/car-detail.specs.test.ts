import { describe, expect, it } from "vitest";
import { formatMetres, getCarSpecs, withCycle } from "./car-detail.specs";

// T-22g3 · AC-9 (specs/001-lebauto.md): los datos técnicos salen de la base de datos, en formato español; el que falta no se rellena.
const text = (spec?: { value: string; unit: string }) => spec && `${spec.value} ${spec.unit}`;

describe("AC-9 · datos técnicos de la ficha", () => {
  it("coche de combustión: unidades y coma decimal", () => {
    const specs = getCarSpecs({
      fuel: "Diésel", lengthMm: 4969, widthMm: 1911, heightMm: 1420, weightKg: 1895, trunkLiters: 535, fuelTankLiters: 73,
      topSpeedKmh: 250, acceleration0To100: 6.4, consumptionCombined: 5.9, co2GKm: 156,
    });
    expect(Object.values(specs).map(text)).toEqual([
      "4969 mm", "1911 mm", "1420 mm", "1895 kg", "535 l", "73 l", "250 km/h", "6,4 s", "5,9 l/100 km", "156 g/km",
    ]);
  });

  it("eléctrico: kWh/100 km, 0 g/km es un dato y no hay depósito", () => {
    const specs = getCarSpecs({ fuel: "Eléctrico", consumptionCombined: 21, co2GKm: 0 });
    expect(text(specs.consumption)).toBe("21,0 kWh/100 km");
    expect(text(specs.co2)).toBe("0 g/km");
    expect(specs.fuelTank).toBeUndefined();
  });

  it("gas natural (GNC): el consumo va en kg/100 km; el GLP, en litros", () => {
    expect(text(getCarSpecs({ fuel: "Gas natural (GNC)", consumptionCombined: 3.6 }).consumption)).toBe("3,6 kg/100 km");
    expect(text(getCarSpecs({ fuel: "Gas licuado (GLP)", consumptionCombined: 7 }).consumption)).toBe("7,0 l/100 km");
  });

  it("aceleración y consumo llevan siempre un decimal; el depósito, solo si lo tiene", () => {
    const specs = getCarSpecs({ fuel: "Gasolina", acceleration0To100: 4, consumptionCombined: 12, fuelTankLiters: 79.9 });
    expect(text(specs.acceleration)).toBe("4,0 s");
    expect(text(specs.consumption)).toBe("12,0 l/100 km");
    expect(text(specs.fuelTank)).toBe("79,9 l");
  });

  it("sin datos no estima nada, aunque se conozca la potencia o la versión", () => {
    const car = { fuel: "Gasolina", power: 278, variant: "Familiar" };
    expect(Object.values(getCarSpecs(car)).filter(Boolean)).toEqual([]);
  });

  it("las figuras dan la misma medida en metros con dos decimales", () => {
    expect([4694, 1849, 1900].map(formatMetres)).toEqual(["4,69 m", "1,85 m", "1,90 m"]);
  });

  it("el ciclo acompaña a la etiqueta solo si se conoce", () => {
    expect(withCycle("Consumo combinado", "WLTP")).toBe("Consumo combinado (WLTP)");
    expect(withCycle("Consumo combinado")).toBe("Consumo combinado");
  });
});
