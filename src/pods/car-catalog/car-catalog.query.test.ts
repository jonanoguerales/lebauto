import { describe, expect, it } from "vitest";
import {
  buildCatalogQueryPlan,
  canonicalCatalogFilters,
  CATALOG_PAGE_SIZE,
  normalizeBound,
  quotePostgrestList,
} from "./car-catalog.query";

// T-14b · AC-4 a AC-6 y AC-34: filtros, orden y página se traducen a la consulta de Supabase (PostgREST). La
// semántica es la del antiguo `filterCars`: O dentro de un filtro, Y entre filtros, límites incluidos, marca O
// modelo, potencia y cilindrada sin dato cuentan como 0.
const TIE_BREAK = [
  { column: "created_at", ascending: false },
  { column: "id", ascending: false },
];

describe("buildCatalogQueryPlan", () => {
  it("AC-6: sin filtros, primera página de 12 y «más recientes» con desempate por id", () => {
    expect(CATALOG_PAGE_SIZE).toBe(12);
    expect(buildCatalogQueryPlan({}, "recent", 1)).toEqual({ filters: [], or: [], order: TIE_BREAK, range: [0, 11] });
  });

  it("AC-6: la página N pide las filas de esa página con range()", () => {
    expect(buildCatalogQueryPlan({}, "recent", 2).range).toEqual([12, 23]);
    expect(buildCatalogQueryPlan({}, "recent", 3, 5).range).toEqual([10, 14]);
  });

  it("AC-5: cada orden va primero y después el desempate de «más recientes»", () => {
    expect(buildCatalogQueryPlan({}, "price-asc", 1).order).toEqual([{ column: "price", ascending: true }, ...TIE_BREAK]);
    expect(buildCatalogQueryPlan({}, "price-desc", 1).order).toEqual([{ column: "price", ascending: false }, ...TIE_BREAK]);
    expect(buildCatalogQueryPlan({}, "km-asc", 1).order).toEqual([{ column: "mileage", ascending: true }, ...TIE_BREAK]);
  });

  it("AC-4/AC-34: cada filtro de lista es un `in` sobre su columna (O entre sus valores)", () => {
    const plan = buildCatalogQueryPlan(
      {
        bodyType: ["SUV", "Berlina"],
        fuel: ["Eléctrico"],
        location: ["Madrid"],
        color: ["Gris / Plata"],
        transmission: ["Automático"],
        environmentalTag: ["0"],
        drivetrain: ["4x4"],
        condition: ["KM0", "Seminuevo"],
      },
      "recent",
      1,
    );
    expect(plan.filters).toEqual([
      { column: "body_type", operator: "in", value: '("SUV","Berlina")' },
      { column: "fuel", operator: "in", value: '("Eléctrico")' },
      { column: "location", operator: "in", value: '("Madrid")' },
      { column: "color", operator: "in", value: '("Gris / Plata")' },
      { column: "transmission", operator: "in", value: '("Automático")' },
      { column: "environmental_tag", operator: "in", value: '("0")' },
      { column: "drivetrain", operator: "in", value: '("4x4")' },
      { column: "condition", operator: "in", value: '("KM0","Seminuevo")' },
    ]);
    expect(plan.or).toEqual([]);
  });

  it("AC-4: una lista vacía no filtra", () => {
    expect(buildCatalogQueryPlan({ color: [], condition: [] }, "recent", 1).filters).toEqual([]);
  });

  it("AC-4: rangos de precio, año, km, puertas y plazas con los límites incluidos (gte/lte)", () => {
    const plan = buildCatalogQueryPlan(
      { minPrice: 10000, maxPrice: 30000, minYear: 2018, maxYear: 2022, minKm: 0, maxKm: 50000, doorFrom: 3, doorTo: 5, seatFrom: 2, seatTo: 7 },
      "recent",
      1,
    );
    expect(plan.filters).toEqual([
      { column: "price", operator: "gte", value: 10000 },
      { column: "price", operator: "lte", value: 30000 },
      { column: "year", operator: "gte", value: 2018 },
      { column: "year", operator: "lte", value: 2022 },
      { column: "mileage", operator: "gte", value: 0 },
      { column: "mileage", operator: "lte", value: 50000 },
      { column: "doors", operator: "gte", value: 3 },
      { column: "doors", operator: "lte", value: 5 },
      { column: "seats", operator: "gte", value: 2 },
      { column: "seats", operator: "lte", value: 7 },
    ]);
  });

  it("AC-4: potencia y cilindrada sin dato cuentan como 0 (como `?? 0` en el cliente)", () => {
    // min > 0 y max < 0 excluyen los nulos por sí solos; si el 0 entra en el rango, los nulos también.
    expect(buildCatalogQueryPlan({ minPower: 200, maxEngineDisplacement: -1 }, "recent", 1)).toMatchObject({
      filters: [
        { column: "power", operator: "gte", value: 200 },
        { column: "engine_displacement", operator: "lte", value: -1 },
      ],
      or: [],
    });
    expect(buildCatalogQueryPlan({ maxPower: 300, minEngineDisplacement: 0 }, "recent", 1)).toMatchObject({
      filters: [],
      or: ["power.lte.300,power.is.null", "engine_displacement.gte.0,engine_displacement.is.null"],
    });
  });

  it("AC-4: marca y modelo se suman con O en una sola cláusula", () => {
    expect(buildCatalogQueryPlan({ brand: ["Audi"], model: ["Model 3"] }, "recent", 1).or).toEqual([
      'brand.in.("Audi"),model.in.("Model 3")',
    ]);
    expect(buildCatalogQueryPlan({ brand: ["Audi", "BMW"] }, "recent", 1).or).toEqual(['brand.in.("Audi","BMW")']);
    expect(buildCatalogQueryPlan({ model: ["i4"] }, "recent", 1).or).toEqual(['model.in.("i4")']);
  });

  it("AC-4/AC-34: los filtros de lista, rango y marca/modelo se combinan con Y", () => {
    const plan = buildCatalogQueryPlan({ brand: ["Audi"], condition: ["KM0"], maxPrice: 1000 }, "price-asc", 2);
    expect(plan).toEqual({
      filters: [
        { column: "condition", operator: "in", value: '("KM0")' },
        { column: "price", operator: "lte", value: 1000 },
      ],
      or: ['brand.in.("Audi")'],
      order: [{ column: "price", ascending: true }, ...TIE_BREAK],
      range: [12, 23],
    });
  });
});

describe("quotePostgrestList", () => {
  it("AC-4: entrecomilla cada valor y escapa comillas y barras (caracteres reservados de PostgREST)", () => {
    expect(quotePostgrestList(["Serie 1, 118d", "A (B)", 'Dice "hola"', "a\\b"])).toBe(
      '("Serie 1, 118d","A (B)","Dice \\"hola\\"","a\\\\b")',
    );
  });
});

// T-14b (vuelta 2) · AC-4: los límites se ajustan a lo que admite cada columna (smallint, integer, numeric), para
// que un decimal o un número enorme escrito en el campo no haga fallar la consulta y den lo mismo que antes.
describe("límites de rango que admite la columna", () => {
  it("AC-4: decimales en km, año y potencia: gte sube y lte baja al entero (mismo resultado)", () => {
    expect(buildCatalogQueryPlan({ minKm: 1000.5, maxKm: 15000.5, minYear: 2020.5 }, "recent", 1).filters).toEqual([
      { column: "year", operator: "gte", value: 2021 },
      { column: "mileage", operator: "gte", value: 1001 },
      { column: "mileage", operator: "lte", value: 15000 },
    ]);
    expect(buildCatalogQueryPlan({ minPower: 150.5 }, "recent", 1).filters).toEqual([
      { column: "power", operator: "gte", value: 151 },
    ]);
    expect(buildCatalogQueryPlan({ maxPower: 0.5 }, "recent", 1).or).toEqual(["power.lte.0,power.is.null"]);
  });

  it("AC-4: año 99999 o km 1e10: como máximo no filtra y como mínimo no deja ningún coche", () => {
    expect(buildCatalogQueryPlan({ maxYear: 99999, maxKm: 1e10, doorTo: 40000 }, "recent", 1).filters).toEqual([]);
    expect(buildCatalogQueryPlan({ minYear: 99999, minPower: 1e21 }, "recent", 1)).toMatchObject({
      filters: [
        { column: "year", operator: "in", value: "()" },
        { column: "power", operator: "in", value: "()" },
      ],
      or: [],
    });
  });

  it("AC-4: el precio admite decimales y se acota igual por arriba y por abajo", () => {
    expect(normalizeBound("price", "gte", 1234.56)).toBe(1234.56);
    expect(normalizeBound("price", "lte", 1e21)).toBe("all");
    expect(normalizeBound("price", "gte", 1e21)).toBe("none");
    expect(normalizeBound("year", "gte", -99999)).toBe("all");
    expect(normalizeBound("doors", "lte", -40000)).toBe("none");
  });
});

// T-19b · AC-8: la caché del listado usa los filtros como clave; la misma búsqueda escrita de dos formas comparte entrada.
describe("canonicalCatalogFilters", () => {
  it("AC-8: ordena claves y valores, quita repetidos, listas vacías y undefined", () => {
    expect(
      canonicalCatalogFilters({ fuel: ["Gasolina", "Eléctrico", "Gasolina"], brand: [], minPrice: undefined, maxKm: 0 }),
    ).toEqual({ fuel: ["Eléctrico", "Gasolina"], maxKm: 0 });
    expect(JSON.stringify(canonicalCatalogFilters({ fuel: ["B", "A"], color: ["Rojo"] }))).toBe(
      JSON.stringify(canonicalCatalogFilters({ color: ["Rojo"], fuel: ["A", "B"] })),
    );
  });

  it("AC-4: no cambia la consulta (un `in` no depende del orden de sus valores)", () => {
    const filters = { condition: ["Seminuevo", "KM0"], minYear: 2018 };
    expect(buildCatalogQueryPlan(canonicalCatalogFilters(filters), "recent", 1).filters).toEqual([
      { column: "condition", operator: "in", value: '("KM0","Seminuevo")' },
      { column: "year", operator: "gte", value: 2018 },
    ]);
  });
});
