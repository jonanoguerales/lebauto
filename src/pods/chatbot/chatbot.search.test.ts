import { describe, expect, it } from "vitest";
import { parseBudget } from "./chatbot.price";
import { describeCatalogSearch, parseCatalogSearch, refineCatalogSearch } from "./chatbot.search";

// AC-38 (specs/001-lebauto.md): lo escrito en el chat se convierte en filtros que el catálogo acepta.
const stock = [
  { brand: "Audi", model: "A7 Sportback" },
  { brand: "Audi", model: "e-tron GT" },
  { brand: "BMW", model: "i4" },
  { brand: "Porsche", model: "911" },
  { brand: "Tesla", model: "Model 3" },
  { brand: "Mercedes-Benz", model: "Clase A" },
];

describe("parseCatalogSearch (AC-38)", () => {
  it.each([
    ["SUV negro diésel hasta 25.000 €", { bodyType: "SUV", color: "Negro", fuel: "Diésel", maxPrice: "25000" }],
    ["suv negro diesel hasta 25000", { bodyType: "SUV", color: "Negro", fuel: "Diésel", maxPrice: "25000" }],
    ["berlina ELÉCTRICA gris", { bodyType: "Berlina", fuel: "Eléctrico", color: "Gris / Plata" }],
    ["entre 20.000 y 30 mil euros", { minPrice: "20000", maxPrice: "30000" }],
    ["más de 40 000 €", { minPrice: "40000" }],
    ["híbrido enchufable", { fuel: "Híbrido enchufable" }],
    ["gasolina o diésel", { fuel: "Diésel,Gasolina" }],
    ["automático", { transmission: "Automático,CVT,DSG / Doble embrague" }],
    ["con menos de 50.000 km y 5 puertas de 2021", {}],
    ["algo bonito y barato", {}],
  ])("«%s»", (text, expected) => {
    expect(parseCatalogSearch(text, stock)).toEqual(expected);
  });

  it.each([
    ["Tesla Model 3", { model: "Model 3" }],
    ["el e-tron de Audi", { model: "e-tron GT" }],
    ["un a7", { model: "A7 Sportback" }],
    ["porsche 911 100.000 €", { model: "911", maxPrice: "100000" }],
    ["bmw o tesla model 3", { brand: "BMW", model: "Model 3" }],
    ["un mercedes", { brand: "Mercedes-Benz" }],
    ["Renault", { brand: "Renault" }],
    ["¿qué modelo me recomiendas?", {}],
  ])("«%s» usa la marca y el modelo como están en el stock", (text, expected) => {
    expect(parseCatalogSearch(text, stock)).toEqual(expected);
  });

  it.each([
    ["no más de 20.000 €", { maxPrice: "20000" }],
    ["no mas de 20 mil euros", { maxPrice: "20000" }],
    ["no quiero gastar más de 20000", { maxPrice: "20000" }],
    ["al menos 20.000 €", { minPrice: "20000" }],
    ["20.000 € como mínimo", { minPrice: "20000" }],
    ["entre 10 y 20 mil", { minPrice: "10000", maxPrice: "20000" }],
    ["entre 10 y 20.000 €", { minPrice: "10000", maxPrice: "20000" }],
    ["de 10 a 20 mil euros", { minPrice: "10000", maxPrice: "20000" }],
    ["entre 50.000 y 100.000 €", { minPrice: "50000", maxPrice: "100000" }],
    ["entre 50.000 y 100.000 km", {}],
    ["entre 50 y 100 mil kilómetros", {}],
    ["de 10 a 20 mil km", {}],
    ["desde 50.000 hasta los 100.000 km", {}],
    ["50.000-80.000 km", {}],
    ["SUV de 50.000 a 80.000 km", { bodyType: "SUV" }],
    ["entre 50.000 y 80.000 km, hasta 20.000 €", { maxPrice: "20000" }],
    ["menos de 20.000 €", { maxPrice: "20000" }],
    ["entrada de 3.000 €", {}],
    ["hasta 9000", { maxPrice: "9000" }],
    ["Peugeot 3008", { brand: "Peugeot" }],
    ["Peugeot 5008 gasolina", { brand: "Peugeot", fuel: "Gasolina" }],
    ["hasta 5 pasajeros", {}],
    ["menos de 3 litros", {}],
    ["para más de 4 personas", {}],
    ["más de 200 caballos", {}],
    ["autonomía de más de 400", {}],
    ["más de 1000 caballos y 1.500 kilos", {}],
    ["cuota de 300 euros al mes", {}],
    ["1.200 € al mes", {}],
    ["con 3.000 € de entrada", {}],
    ["desde 2018", {}],
    [`hasta ${"9".repeat(400)}`, {}],
  ])("precio en «%.40s»", (text, expected) => {
    expect(parseCatalogSearch(text, stock)).toEqual(expected);
  });

  it.each([
    ["no quiero diésel", {}],
    ["no quiero diésel, gasolina", {}],
    ["que no sea diesel ni negro", {}],
    ["no quiero diésel, gasolina ni híbrido", {}],
    ["sin ser rojo", {}],
    ["diésel no", {}],
    ["cualquier color menos negro", {}],
    ["eléctrico no híbrido", { fuel: "Eléctrico" }],
    ["berlina, no diésel, hasta 20.000 €", { bodyType: "Berlina", maxPrice: "20000" }],
    ["no quiero diésel, pero sí un eléctrico", { fuel: "Eléctrico" }],
    ["no sé, un suv", { bodyType: "SUV" }],
    ["Renault, no Peugeot", { brand: "Renault" }],
  ])("no filtra por lo que se descarta: «%s»", (text, expected) => {
    expect(parseCatalogSearch(text, stock)).toEqual(expected);
  });

  it.each(["lo mínimo", "una audiencia", "un suvenir", "me sonrojo", "la supermanualidad"])(
    "no reconoce palabras dentro de otras: «%s»",
    (text) => {
      expect(parseCatalogSearch(text, stock)).toEqual({});
    },
  );

  it("sin el stock reconoce las marcas conocidas", () => {
    expect(parseCatalogSearch("bmw y vw")).toEqual({ brand: "BMW,Volkswagen" });
  });
});

it("AC-38: refinar conserva lo anterior, y otro modelo sustituye a la marca", () => {
  expect(refineCatalogSearch({ brand: "BMW", color: "Rojo" }, { model: "Model 3" })).toEqual({
    brand: undefined,
    model: "Model 3",
    color: "Rojo",
  });
});

it("AC-38: refinar el precio sustituye al anterior", () => {
  expect(refineCatalogSearch({ maxPrice: "20000", fuel: "Diésel" }, { minPrice: "30000" })).toEqual({
    maxPrice: undefined,
    minPrice: "30000",
    fuel: "Diésel",
  });
});

it("AC-38: los filtros aplicados se dicen con palabras", () => {
  expect(describeCatalogSearch({ bodyType: "Coupe", fuel: "Diésel,Gasolina", minPrice: "10000", maxPrice: "30000" })).toBe(
    "Coupé, Diésel o Gasolina, desde 10.000\u00a0€, hasta 30.000\u00a0€",
  );
  expect(describeCatalogSearch({ transmission: "Automático,CVT,DSG / Doble embrague" })).toBe("Automático");
  expect(describeCatalogSearch({ brand: undefined })).toBe("");
});

it.each([
  ["25.000 €", "25000"],
  ["unos 25000", "25000"],
  ["hasta 30.000,50€", "30000"],
  ["entre 15.000 y 20.000", "20000"],
  ["20 mil", "20000"],
  ["25", "25000"],
  ["2000", "2000"],
  ["no más de 20.000", "20000"],
  ["menos de 20", "20000"],
  ["no más de 25", "25000"],
  ["300 al mes", undefined],
  ["20 al mes", undefined],
  ["menos de 5 plazas", undefined],
  ["300", undefined],
  ["no lo sé", undefined],
  ["", undefined],
])("AC-38: el presupuesto «%s» es %s", (text, expected) => {
  expect(parseBudget(text).maxPrice).toBe(expected);
});

it("AC-38: un presupuesto mínimo no se convierte en máximo", () => {
  expect(parseBudget("entre 10 y 20")).toEqual({ minPrice: "10000", maxPrice: "20000" });
  expect(parseBudget("más de 20")).toEqual({ minPrice: "20000" });
  expect(parseBudget("más de 20.000")).toEqual({ minPrice: "20000" });
});
