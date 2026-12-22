import { describe, expect, it } from "vitest";
import { toSellCarFormValues } from "./sell-car.mappers";
import { emptySellCarValues } from "./sell-car.vm";

// T-21b · AC-15, AC-18 (specs/001-lebauto.md): lectura del FormData del formulario de vender tu coche.
describe("toSellCarFormValues (AC-15, AC-18)", () => {
  it("lee los nueve campos tal como llegan e ignora el resto", () => {
    const values = { name: " Ana ", email: "ana@example.com", phone: "600000000", brand: "Seat", model: "Ibiza", year: "2019", kilometers: "50.000", fuel: "Diésel", comments: "Libro de revisiones" };
    const formData = new FormData();
    for (const [key, value] of Object.entries(values)) formData.set(key, value);
    formData.set("otro", "se ignora");

    expect(toSellCarFormValues(formData)).toEqual(values);
  });

  it("los campos ausentes o que no son texto quedan vacíos (combustible sin elegir incluido)", () => {
    const formData = new FormData();
    formData.set("name", new Blob(["x"]), "fichero.txt");

    expect(toSellCarFormValues(formData)).toEqual(emptySellCarValues);
  });
});
