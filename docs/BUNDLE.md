# JavaScript de cliente por ruta (T-20)

Registro de las mediciones del JS de primera carga de las rutas públicas y del dashboard. Cada tarea de T-20
añade su tabla «después» y la diferencia con la anterior, que pasa a ser la nueva línea base.

## Cómo se mide

Dos fuentes, porque miden cosas distintas:

1. **Analizador de Next 16.4 (evidencia de build)**, según la skill `next-bundle-optimizer`:

   ```bash
   set -o pipefail
   pnpm exec next analyze --output --snapshot 't20a-after'          # nombre distinto en cada medición
   pnpm exec next analyze export --snapshot 't20a-after' | gzip > after.jsonl.gz
   gzip -dc after.jsonl.gz | node scripts/bundle-firstload.mjs 7
   ```

   `scripts/bundle-firstload.mjs` toma, por ruta, la unión de las salidas `[client-fs]/*.js` de los grupos `bootstrap` y
   `render_dependent` (en esta app no hay grupos `async`) y suma los registros `part` de esas salidas: `size`
   (descomprimido) y `compressed_size` (comprimido **atribuido** por el analizador, no la transferencia real).
   Los paquetes se agrupan por nombre en `node_modules` o por carpeta de `src/`. El esquema está en
   `require.resolve('next/analyze/graph-v1.schema.json')`. Cubre el dashboard sin necesidad de sesión.

2. **Transferencia real con `next start`** (gzip del servidor de Next): tras `pnpm build`, arrancar
   `pnpm exec next start -p 3170`, leer el HTML de cada ruta con `curl`, coger los `<script src="/_next/static/…js">`
   y sumar el tamaño descargado de cada uno con y sin `Accept-Encoding: gzip`
   (`curl -s -H 'Accept-Encoding: gzip' -o /dev/null -w '%{size_download}'`). No incluye los chunks que el router
   precarga después ni el dashboard (sin sesión redirige a `/sign-in`).

Ficha medida: `/coches-segunda-mano/audi-a7-sportback-con-128000km-2014-f981b658`.
Unidades: KiB (1024 bytes). «next» incluye React y React DOM, que vienen dentro de `next`.

## Línea base — antes de T-20a (2026-12-22, commit c743737)

### Analizador (snapshot `t20a-before`)

| Ruta | Chunks | Descomprimido | Comprimido atribuido | Paquetes más pesados (descomprimido/comprimido) |
|---|---:|---:|---:|---|
| `/` | 17 | 850.0 | 342.8 | next 466.3/178.8, framer-motion 77.6/35.8, motion-dom 35.2/19.3, pods/chatbot 39.5/14.8, pods/home 23.0/10.5, sonner 34.4/9.2, tailwind-merge 23.6/7.4 |
| `/coches-segunda-mano` | 19 | 899.2 | 363.3 | next, framer-motion, pods/car-catalog 49.7/20.8, motion-dom, pods/chatbot, common/components 24.2/10.4, sonner 34.4/9.2 |
| `/coches-segunda-mano/[slug]` | 18 | 863.7 | 349.5 | next, framer-motion, motion-dom, pods/car-detail 45.5/19.2, pods/chatbot, sonner 34.4/9.2, tailwind-merge |
| `/contacto` | 18 | 946.0 | 368.3 | next, framer-motion, zod 104.7/33.5, motion-dom, pods/chatbot, react-hook-form 39.9/13.4, sonner 34.4/9.2 |
| `/gestion-de-venta` | 18 | 829.4 | 331.9 | next, framer-motion, motion-dom, pods/chatbot, sonner 34.4/9.2, tailwind-merge, @radix-ui/react-select 19.8/6.7 |
| `/renting` | 16 | 789.2 | 316.0 | next, framer-motion, motion-dom, pods/chatbot, sonner 34.4/9.2, tailwind-merge |
| `/cargadores` | 15 | 772.4 | 309.5 | next, framer-motion, motion-dom, pods/chatbot, sonner 34.4/9.2, tailwind-merge |
| `/sign-in` | 12 | 644.2 | 236.2 | next, zod 104.7/33.5, sonner 34.4/9.2, tailwind-merge |
| `/_not-found` | 9 | 494.3 | 184.3 | next, sonner 34.4/9.2 |
| `/dashboard` | 12 | 951.8 | 387.2 | next 451.5/171.0, recharts 286.6/126.4, es-toolkit 17.0/9.9, sonner 34.4/9.2, d3-scale 13.9/6.6 |
| `/dashboard/vehiculos` | 20 | 1152.6 | 413.0 | next, zod 104.7/33.5, @supabase/auth-js 101.2/25.5, pods/dashboard-vehicles 43.1/16.4, react-hook-form 39.9/13.4 |

### Transferencia real (`next start`, gzip)

| Ruta | Scripts | Transferido (gzip) | Descomprimido |
|---|---:|---:|---:|
| `/` | 17 | 305.7 | 953.9 |
| `/coches-segunda-mano` | 19 | 319.7 | 1003.0 |
| ficha de coche | 18 | 308.6 | 967.7 |
| `/contacto` | 18 | 331.1 | 1050.7 |
| `/gestion-de-venta` | 18 | 297.4 | 933.2 |
| `/renting` | 16 | 283.5 | 893.1 |
| `/cargadores` | 15 | 277.6 | 876.3 |
| `/sign-in` | 12 | 228.9 | 748.6 |

## Después de T-20a (2026-12-22)

Cambios: sin `'use client'` en los banners y la sección de venta de la portada y en `CarCardSkeleton`; las
tarjetas de testimonios se renderizan en el servidor y solo el carrusel es isla; el Toaster (sonner) sale del
layout raíz y solo se monta en contacto, venta, catálogo y dashboard.

### Analizador (snapshot `t20a-after`)

| Ruta | Chunks | Descomprimido | Comprimido atribuido | Diferencia (desc./comp.) | Paquetes más pesados |
|---|---:|---:|---:|---:|---|
| `/` | 17 | 804.5 | 328.1 | **−45.5 / −14.7** | next 466.6/178.8, framer-motion 77.6/35.8, motion-dom 35.2/19.3, pods/chatbot 39.5/14.8, tailwind-merge 23.6/7.4, embla-carousel 16.3/6.6, pods/home 14.0/6.3 |
| `/coches-segunda-mano` | 19 | 899.2 | 363.3 | 0 / 0 | sin cambios (usa toasts: conserva sonner) |
| `/coches-segunda-mano/[slug]` | 18 | 827.7 | 339.4 | **−36.0 / −10.1** | next, framer-motion, motion-dom, pods/car-detail 45.5/19.2, pods/chatbot |
| `/contacto` | 19 | 946.2 | 368.3 | +0.2 / 0 | sin cambios (usa toasts) |
| `/gestion-de-venta` | 18 | 829.4 | 331.9 | 0 / 0 | sin cambios (usa toasts) |
| `/renting` | 16 | 753.2 | 305.9 | **−36.0 / −10.1** | next, framer-motion, motion-dom, pods/chatbot, tailwind-merge |
| `/cargadores` | 15 | 736.3 | 299.4 | **−36.1 / −10.1** | next, framer-motion, motion-dom, pods/chatbot, tailwind-merge |
| `/sign-in` | 11 | 607.1 | 225.3 | **−37.1 / −10.9** | next, zod, tailwind-merge |
| `/_not-found` | 8 | 454.5 | 171.8 | **−39.8 / −12.5** | next |
| `/dashboard` | 12 | 951.8 | 387.2 | 0 / 0 | sin cambios (usa toasts) |
| `/dashboard/vehiculos` | 20 | 1152.6 | 412.9 | 0 / −0.1 | sin cambios (usa toasts) |

### Transferencia real (`next start`, gzip)

| Ruta | Scripts | Transferido (gzip) | Descomprimido | Diferencia (gzip / desc.) |
|---|---:|---:|---:|---:|
| `/` | 17 | 293.1 | 908.3 | **−12.6 / −45.6** |
| `/coches-segunda-mano` | 19 | 319.0 | 1003.0 | −0.7 / 0 |
| ficha de coche | 18 | 298.8 | 931.6 | **−9.8 / −36.1** |
| `/contacto` | 19 | 331.5 | 1050.8 | +0.4 / +0.1 |
| `/gestion-de-venta` | 18 | 297.2 | 933.2 | −0.2 / 0 |
| `/renting` | 16 | 273.7 | 857.1 | **−9.8 / −36.0** |
| `/cargadores` | 15 | 267.9 | 840.2 | **−9.7 / −36.1** |
| `/sign-in` | 11 | 218.5 | 711.5 | **−10.4 / −37.1** |

Siguientes candidatos (por peso en las rutas públicas): `framer-motion` + `motion-dom` (~113 KiB desc. / ~55 KiB
comp. en todas las públicas, por el menú móvil del Navbar y la galería de la ficha), el chatbot (~40 KiB en todas
las públicas), embla en la portada (~17 KiB, Fase 5) y `zod` + `react-hook-form` en contacto (T-21).
