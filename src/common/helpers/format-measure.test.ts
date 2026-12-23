import { describe, expect, it } from "vitest";
import { formatMeasure } from "./format-measure";

// T-22e3 · AC-11, AC-12, AC-14: potencia, eficiencia y peso de los cargadores con coma decimal (es-ES).
describe("formatMeasure (T-22e3 AC-11, AC-12)", () => {
  it("AC-11: usa coma decimal y un espacio antes de la unidad", () => {
    expect(formatMeasure(7.4, "kW")).toBe("7,4 kW");
    expect(formatMeasure(1.25, "kg")).toBe("1,25 kg");
  });

  it("AC-11: los enteros van sin decimales", () => {
    expect(formatMeasure(22, "kW")).toBe("22 kW");
    expect(formatMeasure(11.0, "kW")).toBe("11 kW");
  });

  it("AC-12: el porcentaje va pegado a la cifra, como en el resto de la web", () => {
    expect(formatMeasure(97.5, "%")).toBe("97,5%");
  });

  it("AC-11: separa los millares de cinco cifras o más (norma es-ES)", () => {
    expect(formatMeasure(12500.5, "kg")).toBe("12.500,5 kg");
  });
});
