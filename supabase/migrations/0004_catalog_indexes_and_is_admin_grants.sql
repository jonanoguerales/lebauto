-- 0004 · Índices del orden y del filtro por estado del catálogo + permisos de is_admin() (T-13).
-- Idempotente: se puede reaplicar sin errores (spec 002, AC-1).

-- ── Índices desde las consultas de T-14 (spec 001, AC-5 y AC-34) ────────────
-- Orden por defecto del catálogo: «más recientes» (created_at desc) paginado con range().
create index if not exists cars_created_at_idx on public.cars (created_at desc);
-- Filtro por estado (AC-34: .in('condition', …)) con el orden por defecto: igualdad primero, luego orden.
-- Sirve también a los enlaces «Km0» y «Ocasión» de la portada.
create index if not exists cars_condition_created_at_idx on public.cars (condition, created_at desc);
-- Sin índice a propósito (igual que doors/seats en 0001): transmission, environmental_tag y drivetrain tienen
-- 2-5 valores (poca selectividad), y power / engine_displacement son filtros secundarios que siempre van con
-- otros ya indexados. Se revisará con pg_stat_statements si el catálogo crece.

-- ── is_admin(): anon no la necesita ──────────────────────────────────────────
-- Las políticas que la usan son todas «to authenticated» (tablas y Storage) y anon no tiene grants de
-- escritura, así que nunca la evalúa. Quitarle EXECUTE la saca de la API RPC para anon (advisor de Supabase
-- «security definer function executable by anon»). authenticated la mantiene: la evalúan sus políticas.
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;
