-- 0005 · Orden fijo del equipamiento por tipo: columna features.position (T-14c, spec 001 AC-9).
-- Idempotente: se puede reaplicar sin errores y sin pisar posiciones ya asignadas (spec 002, AC-1).

alter table public.features add column if not exists position smallint;

-- ── Relleno inicial ──────────────────────────────────────────────────────────
-- Fuente de verdad: el orden de FEATURE_NAMES en scripts/seed/features-data.ts (agrupado por tipo:
-- navegación y conectividad, cámaras y asistentes, luces y confort, carrocería, mecánica). Se casa por nombre,
-- no por el orden físico de la tabla. Solo toca filas sin posición, así que reaplicarla no cambia nada.
update public.features as f
set position = s.position
from (values
  (1, 'Navegador GPS'),
  (2, 'Apple CarPlay y Android Auto'),
  (3, 'Cámara de visión trasera'),
  (4, 'Cámara 360°'),
  (5, 'Sensores de aparcamiento delanteros y traseros'),
  (6, 'Control de crucero adaptativo'),
  (7, 'Asistente de mantenimiento de carril'),
  (8, 'Faros LED matriciales'),
  (9, 'Techo panorámico de cristal'),
  (10, 'Asientos delanteros calefactables'),
  (11, 'Asientos eléctricos con memoria'),
  (12, 'Tapicería de cuero'),
  (13, 'Climatizador bizona'),
  (14, 'Acceso y arranque sin llave'),
  (15, 'Portón trasero eléctrico'),
  (16, 'Sistema de sonido premium'),
  (17, 'Head-up display'),
  (18, 'Cargador inalámbrico para el móvil'),
  (19, 'Bomba de calor'),
  (20, 'Suspensión neumática'),
  (21, 'Enganche de remolque'),
  (22, 'Llantas de aleación')
) as s (position, name)
where f.name = s.name
  and f.position is null;

-- Las que no están en el seed (creadas desde el dashboard) van al final, por nombre.
update public.features as f
set position = n.position
from (
  select
    id,
    (select coalesce(max(position), 0) from public.features) + row_number() over (order by name) as position
  from public.features
  where position is null
) as n
where f.id = n.id;

-- ── Altas nuevas: al final ───────────────────────────────────────────────────
-- Un default de columna no puede ser una subconsulta, así que un trigger BEFORE INSERT pone max + 1 cuando la
-- fila llega sin posición (el dashboard actual no la envía). Corre antes del NOT NULL y de las políticas
-- (docs de CREATE TRIGGER / CREATE POLICY). Sin secuencia: evita tener que dar USAGE a authenticated.
-- SECURITY INVOKER: quien inserta ya es admin y tiene SELECT sobre features. Un empate por altas
-- concurrentes no rompe nada: la ficha desempata por nombre.
create or replace function public.features_set_position()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.position is null then
    select coalesce(max(f.position), 0) + 1 into new.position from public.features as f;
  end if;
  return new;
end;
$$;

create or replace trigger features_set_position
before insert on public.features
for each row execute function public.features_set_position();

alter table public.features alter column position set not null;

-- Sin índice: 22 filas que se leen enteras a través de car_features (la ficha ordena unas pocas en memoria).
-- Sin políticas ni grants nuevos: las de 0002 son por tabla y ya cubren la columna (lectura pública, escritura
-- solo admin).
