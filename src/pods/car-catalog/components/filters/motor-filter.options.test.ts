import { describe, expect, it } from "vitest";
import {
  displacementOptions,
  formatDisplacementOption,
  formatPowerOption,
  powerOptions,
} from "./motor-filter.options";

// T-07b · AC-4: rótulos de las opciones de potencia y cilindrada del filtro «Motor».
describe("opciones de motor", () => {
  it("AC-4: potencia en cv y kW; la última opción es «o más»", () => {
    expect(formatPowerOption(powerOptions[0])).toBe("50 cv (37 kW)");
    expect(formatPowerOption(powerOptions[powerOptions.length - 1])).toBe("500 cv (392 kW) o más");
  });

  it("AC-4: cilindrada con formato español; la última opción es «o más»", () => {
    expect(formatDisplacementOption(displacementOptions[0])).toBe("1000 cc");
    expect(formatDisplacementOption({ cc: 12000 })).toBe("12.000 cc");
    expect(formatDisplacementOption(displacementOptions[displacementOptions.length - 1])).toBe("7000 cc o más");
  });
});
