import { describe, expect, it } from "vitest";
import { catalogSearchHref } from "@/common/helpers/catalog-search";
import { buildCatalogHref, parseCatalogUrl, toUrlSearchParams } from "./car-catalog.url";
import type { FiltersData } from "./car-catalog.vm";

// T-07b/T-07c · AC-4 y AC-5: los filtros y el orden viven en la URL (enlace compartible) y se leen de ella.
describe("buildCatalogHref", () => {
  it("AC-4: sin filtros, la URL del catálogo sin parámetros", () => {
    expect(buildCatalogHref({})).toBe("/coches-segunda-mano");
    expect(buildCatalogHref({ brand: [] })).toBe("/coches-segunda-mano");
  });

  it("AC-4: listas separadas por comas, en el orden de siempre y con environmental_tag", () => {
    expect(
      buildCatalogHref({
        environmentalTag: ["ECO", "C"],
        fuel: ["Diésel"],
        brand: ["Tesla", "BMW"],
        minPrice: 1000,
        doorTo: 5,
      })
    ).toBe("/coches-segunda-mano?brand=Tesla%2CBMW&minPrice=1000&doorTo=5&fuel=Di%C3%A9sel&environmental_tag=ECO%2CC");
  });
});

it("AC-38: los enlaces con filtros del chatbot se leen con los mismos nombres y valores", () => {
  const { searchParams } = new URL(
    catalogSearchHref({
      brand: "BMW",
      model: "Model 3",
      bodyType: "Berlina",
      minPrice: "1000",
      maxPrice: "25000",
      fuel: "Diésel,Gasolina",
      color: "Gris / Plata",
      transmission: "CVT",
    }),
    "https://lebauto.test",
  );
  expect(parseCatalogUrl(searchParams).filters).toEqual({
    brand: ["BMW"],
    model: ["Model 3"],
    bodyType: ["Berlina"],
    minPrice: 1000,
    maxPrice: 25000,
    fuel: ["Diésel", "Gasolina"],
    color: ["Gris / Plata"],
    transmission: ["CVT"],
  });
});

describe("buildCatalogHref con orden", () => {
  it("AC-5: el orden va al final como ?sort= y «más recientes» no aparece", () => {
    expect(buildCatalogHref({}, "recent")).toBe("/coches-segunda-mano");
    expect(buildCatalogHref({}, "km-asc")).toBe("/coches-segunda-mano?sort=km-asc");
    expect(buildCatalogHref({ color: ["Blanco"] }, "price-desc")).toBe(
      "/coches-segunda-mano?color=Blanco&sort=price-desc"
    );
  });
});

const parse = (query: string) => parseCatalogUrl(new URLSearchParams(query));

describe("parseCatalogUrl", () => {
  it("AC-4/AC-5: sin parámetros no hay filtros y el orden es «más recientes»", () => {
    expect(parse("")).toEqual({ filters: {}, sort: "recent", page: 1 });
  });

  it("AC-4: lee todas las claves de siempre (también environmental_tag, motor y tracción)", () => {
    expect(
      parse(
        "brand=Tesla,BMW&model=X1&bodyType=SUV&minPrice=0&maxPrice=30000&minYear=2018&maxYear=2024&minKm=10&maxKm=80000" +
          "&doorFrom=3&doorTo=5&seatFrom=2&seatTo=7&fuel=Di%C3%A9sel&location=Madrid&color=Gris+%2F+Plata" +
          "&minPower=100&maxPower=300&minEngineDisplacement=1000&maxEngineDisplacement=2000" +
          "&transmission=Manual&environmental_tag=ECO,C&drivetrain=4x4"
      ).filters
    ).toEqual({
      brand: ["Tesla", "BMW"],
      model: ["X1"],
      bodyType: ["SUV"],
      minPrice: 0,
      maxPrice: 30000,
      minYear: 2018,
      maxYear: 2024,
      minKm: 10,
      maxKm: 80000,
      doorFrom: 3,
      doorTo: 5,
      seatFrom: 2,
      seatTo: 7,
      fuel: ["Diésel"],
      location: ["Madrid"],
      color: ["Gris / Plata"],
      minPower: 100,
      maxPower: 300,
      minEngineDisplacement: 1000,
      maxEngineDisplacement: 2000,
      transmission: ["Manual"],
      environmentalTag: ["ECO", "C"],
      drivetrain: ["4x4"],
    });
  });

  it("AC-4: ignora vacíos, repetidos dentro de la lista, números inválidos y claves desconocidas", () => {
    expect(parse("brand=&bodyType=SUV,,SUV,Berlina&minKm=abc&doorTo=&foo=bar").filters).toEqual({
      bodyType: ["SUV", "Berlina"],
    });
  });

  it("AC-5: solo acepta los órdenes que existen", () => {
    expect(parse("sort=price-asc").sort).toBe("price-asc");
    expect(parse("sort=price-desc").sort).toBe("price-desc");
    expect(parse("sort=km-asc").sort).toBe("km-asc");
    expect(parse("sort=otro").sort).toBe("recent");
  });

  it("AC-4/AC-5: ida y vuelta URL → filtros → URL sin perder nada", () => {
    const filters: FiltersData = {
      brand: ["Audi", "Tesla"],
      maxPrice: 60000,
      seatFrom: 5,
      color: ["Gris / Plata", "Negro"],
      minPower: 300,
      environmentalTag: ["CERO"],
    };
    const href = buildCatalogHref(filters, "price-desc");
    const back = parseCatalogUrl(new URL(href, "https://lebauto.test").searchParams);
    expect(back).toEqual({ filters, sort: "price-desc", page: 1 });
    expect(buildCatalogHref(back.filters, back.sort)).toBe(href);
  });
});

// T-07d · AC-34: el estado va en `?condition=` (lista con comas) al final, para no mover los enlaces de antes.
describe("condition en la URL", () => {
  it("AC-34: se lee como lista, sin vacíos ni repetidos y con tildes", () => {
    expect(parse("condition=KM0").filters).toEqual({ condition: ["KM0"] });
    expect(parse("condition=Ocasi%C3%B3n,,KM0,Ocasión").filters).toEqual({ condition: ["Ocasión", "KM0"] });
  });

  it("AC-34: va después del resto de filtros y antes del orden", () => {
    expect(buildCatalogHref({ condition: ["KM0", "Ocasión"], fuel: ["Diésel"], drivetrain: ["4x4"] }, "km-asc")).toBe(
      "/coches-segunda-mano?fuel=Di%C3%A9sel&drivetrain=4x4&condition=KM0%2COcasi%C3%B3n&sort=km-asc"
    );
  });

  it("AC-34: ida y vuelta URL → filtros → URL con condition", () => {
    const filters: FiltersData = { brand: ["Tesla"], fuel: ["Eléctrico"], condition: ["Seminuevo", "KM0"] };
    const href = buildCatalogHref(filters, "price-asc");
    const back = parseCatalogUrl(new URL(href, "https://lebauto.test").searchParams);
    expect(back).toEqual({ filters, sort: "price-asc", page: 1 });
    expect(buildCatalogHref(back.filters, back.sort)).toBe(href);
  });

  it("AC-34: las URLs de antes, sin condition, quedan igual", () => {
    const old = "/coches-segunda-mano?brand=Tesla%2CBMW&minPrice=1000&fuel=Di%C3%A9sel&environmental_tag=ECO&sort=km-asc";
    const state = parseCatalogUrl(new URL(old, "https://lebauto.test").searchParams);
    expect(state.filters.condition).toBeUndefined();
    expect(buildCatalogHref(state.filters, state.sort)).toBe(old);
  });
});

// T-14b · AC-6: la página va en `?page=` (al final, solo desde la 2) y el servidor lee los `searchParams` de Next.
describe("página en la URL", () => {
  it("AC-6: la primera página no se escribe; las demás van detrás del orden", () => {
    expect(buildCatalogHref({}, "recent", 1)).toBe("/coches-segunda-mano");
    expect(buildCatalogHref({}, "recent", 2)).toBe("/coches-segunda-mano?page=2");
    expect(buildCatalogHref({ color: ["Negro"] }, "km-asc", 3)).toBe("/coches-segunda-mano?color=Negro&sort=km-asc&page=3");
  });

  it("AC-6: solo enteros desde 1; lo demás es la primera página", () => {
    expect(parse("page=4").page).toBe(4);
    for (const bad of ["page=0", "page=-2", "page=1.5", "page=dos", "page=", "page=1e400"]) expect(parse(bad).page).toBe(1);
  });

  it("AC-6: ida y vuelta con filtros, orden y página", () => {
    const href = buildCatalogHref({ condition: ["KM0"] }, "price-asc", 2);
    const back = parseCatalogUrl(new URL(href, "https://lebauto.test").searchParams);
    expect(back).toEqual({ filters: { condition: ["KM0"] }, sort: "price-asc", page: 2 });
  });

  it("AC-4: los searchParams del servidor se leen igual que los del navegador (si se repite, el primero)", () => {
    const params = toUrlSearchParams({ color: ["Negro", "Blanco"], page: "2", sort: undefined });
    expect(parseCatalogUrl(params)).toEqual({ filters: { color: ["Negro"] }, sort: "recent", page: 2 });
  });
});
