import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const DIR = path.join(process.cwd(), "supabase", "migrations");
const FILES = readdirSync(DIR)
  .filter((f) => f.endsWith(".sql"))
  .sort();
const read = (file: string) => readFileSync(path.join(DIR, file), "utf8").toLowerCase();
const SQL = FILES.map(read).join("\n");

const createdTables = [...SQL.matchAll(/create table (?:if not exists )?public\.(\w+)/g)].map((m) => m[1]);

describe("002 · AC-1/AC-3/AC-4 · migraciones", () => {
  it("crea todas las tablas del contrato", () => {
    for (const table of ["cars", "car_images", "features", "car_features", "chargers", "documentos", "admins"]) {
      expect(createdTables).toContain(table);
    }
  });

  it("activa RLS en cada tabla que crea (y en schema_migrations)", () => {
    for (const table of [...createdTables, "schema_migrations"]) {
      expect(SQL).toContain(`alter table public.${table} enable row level security`);
    }
  });

  it("documentos usa vector(384), es única por coche y tiene índice HNSW", () => {
    expect(SQL).toMatch(/embedding extensions\.vector\(384\)/);
    expect(SQL).toMatch(/car_id uuid not null unique references public\.cars \(id\) on delete cascade/);
    expect(SQL).toMatch(/using hnsw \(embedding extensions\.vector_cosine_ops\)/);
  });

  it("las FKs hacia cars borran en cascada", () => {
    const fks = [...SQL.matchAll(/references public\.cars \(id\)([^,\n]*)/g)].map((m) => m[1]);
    expect(fks.length).toBeGreaterThanOrEqual(3);
    for (const rest of fks) expect(rest).toContain("on delete cascade");
  });

  it("las funciones security definer fijan search_path vacío", () => {
    const definers = SQL.split("create or replace function").filter((f) => f.includes("security definer"));
    expect(definers.length).toBeGreaterThanOrEqual(2);
    for (const fn of definers) expect(fn).toContain("set search_path = ''");
  });

  it("anon no tiene grants sobre documentos ni admins", () => {
    expect(SQL).not.toMatch(/grant [^;]* on public\.documentos to [^;]*anon/);
    expect(SQL).not.toMatch(/grant [^;]* on public\.admins to/);
  });
});

describe("T-13 · 0004 · índices del catálogo y permisos de is_admin()", () => {
  const file = FILES.find((f) => f.startsWith("0004_"));
  const SQL_0004 = file ? read(file) : "";

  it("existe la migración 0004", () => {
    expect(file).toBeDefined();
  });

  it("indexa el orden por defecto (AC-5) y el filtro por estado con ese orden (AC-34)", () => {
    expect(SQL_0004).toContain("create index if not exists cars_created_at_idx on public.cars (created_at desc)");
    expect(SQL_0004).toContain(
      "create index if not exists cars_condition_created_at_idx on public.cars (condition, created_at desc)",
    );
  });

  it("es reaplicable: no crea nada sin if not exists", () => {
    expect(SQL_0004).not.toMatch(/create (?:unique )?index (?!if not exists)/);
    expect(SQL_0004).not.toMatch(/create table (?!if not exists)/);
    expect(SQL_0004).not.toMatch(/create policy/);
  });

  it("quita EXECUTE de is_admin() a anon y la deja a authenticated, después de 0002", () => {
    expect(SQL_0004).toMatch(/revoke execute on function public\.is_admin\(\) from public, anon;/);
    expect(SQL_0004).toMatch(/grant execute on function public\.is_admin\(\) to authenticated;/);
    expect(SQL.lastIndexOf("revoke execute on function public.is_admin() from public, anon")).toBeGreaterThan(
      SQL.lastIndexOf("grant execute on function public.is_admin() to anon"),
    );
  });
});

describe("T-14c · 0005 · features.position (spec 001 AC-9, spec 002 AC-1)", () => {
  const file = FILES.find((f) => f.startsWith("0005_"));
  // Sin comentarios: las comprobaciones miran solo las sentencias.
  const SQL_0005 = (file ? read(file) : "").replace(/--[^\n]*/g, "");

  it("existe la migración 0005", () => {
    expect(file).toBeDefined();
  });

  it("añade la columna position con if not exists y la deja not null", () => {
    expect(SQL_0005).toContain("alter table public.features add column if not exists position smallint");
    expect(SQL_0005).toContain("alter table public.features alter column position set not null");
  });

  it("rellena position con el orden del seed, casando por nombre", async () => {
    const { FEATURE_NAMES } = await import("./seed/features-data");
    const values = [...SQL_0005.matchAll(/\((\d+), '([^']+)'\)/g)].map((m) => [Number(m[1]), m[2]]);
    expect(values).toEqual(FEATURE_NAMES.map((name, i) => [i + 1, name.toLowerCase()]));
    expect(SQL_0005).toMatch(/where f\.name = s\.name\s+and f\.position is null/);
    expect(SQL_0005).not.toContain("ctid");
  });

  it("las que no están en el seed van al final por nombre", () => {
    expect(SQL_0005).toMatch(/coalesce\(max\(position\), 0\) from public\.features\) \+ row_number\(\) over \(order by name\)/);
  });

  it("las altas sin position van al final (trigger before insert, search_path vacío)", () => {
    expect(SQL_0005).toContain("create or replace function public.features_set_position()");
    expect(SQL_0005).toContain("set search_path = ''");
    expect(SQL_0005).toMatch(/create or replace trigger features_set_position\s+before insert on public\.features/);
  });

  it("es reaplicable: solo rellena filas sin posición y no crea nada sin or replace / if not exists", () => {
    const updates = SQL_0005.split(/;\s*/).filter((s) => /^\s*update /.test(s));
    expect(updates).toHaveLength(2);
    for (const u of updates) expect(u).toContain("position is null");
    expect(SQL_0005).not.toMatch(/create (?!or replace)/);
    expect(SQL_0005).not.toMatch(/create policy|grant /);
  });
});
