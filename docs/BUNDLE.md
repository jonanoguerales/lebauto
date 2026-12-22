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

## Después de T-20b (2026-12-22)

Cambios: el Navbar deja de usar framer-motion. `Navbar` pasa a componente de servidor (logo, enlaces de escritorio y
botones de contacto en el HTML) con dos islas: `NavbarShell` (estado de scroll, botón y panel del menú móvil) y
`NavbarLink` (subrayado del enlace activo). El panel es un `<dialog>` modal animado con transiciones CSS
(`@starting-style`, `transition-behavior: allow-discrete`) y la curva es un SVG que se escala en X. framer-motion
sigue instalado: solo lo usa la galería de la ficha (T-20d).

Línea base: el snapshot `t20b-before` (commit 7cbfca4) da las mismas cifras que `t20a-after`, y la transferencia
real de partida es la de «Después de T-20a».

### Analizador (snapshot `t20b-after`)

| Ruta | Chunks | Descomprimido | Comprimido atribuido | Diferencia (desc./comp.) | Paquetes más pesados |
|---|---:|---:|---:|---:|---|
| `/` | 16 | 687.7 | 270.7 | **−116.8 / −57.4** | next 466.6/178.7, pods/chatbot 39.5/14.8, tailwind-merge 23.6/7.4, embla-carousel 16.3/6.6, pods/home 14.0/6.3 |
| `/coches-segunda-mano` | 18 | 782.5 | 306.0 | **−116.7 / −57.3** | next, pods/car-catalog 49.7/20.8, pods/chatbot, common/components 24.3/10.4, sonner 34.4/9.2 |
| `/coches-segunda-mano/[slug]` | 17 | 819.4 | 334.4 | **−8.3 / −5.0** | next, framer-motion 72.6/32.6, pods/car-detail 45.3/19.2, motion-dom 34.1/18.3, pods/chatbot (la galería aún usa framer-motion) |
| `/contacto` | 18 | 829.4 | 310.9 | **−116.8 / −57.4** | next, zod 104.7/33.5, pods/chatbot, react-hook-form 39.9/13.4, sonner 34.4/9.2 |
| `/gestion-de-venta` | 17 | 712.6 | 274.5 | **−116.8 / −57.4** | next, pods/chatbot, sonner 34.4/9.2, tailwind-merge, @radix-ui/react-select 19.8/6.7 |
| `/renting` | 15 | 636.4 | 248.5 | **−116.8 / −57.4** | next, pods/chatbot, tailwind-merge, layouts/site 8.2/4.0 |
| `/cargadores` | 14 | 619.5 | 242.0 | **−116.8 / −57.4** | next, pods/chatbot, tailwind-merge, layouts/site 8.2/4.0 |
| `/sign-in` | 11 | 607.1 | 225.3 | 0 / 0 | sin cambios (no usa el layout público) |
| `/_not-found` | 8 | 454.5 | 171.8 | 0 / 0 | sin cambios |
| `/dashboard` | 12 | 951.8 | 387.2 | 0 / 0 | sin cambios |
| `/dashboard/vehiculos` | 20 | 1152.6 | 412.9 | 0 / 0 | sin cambios |

Comprobación con el mismo export: los registros `part` de `framer-motion`, `motion-dom` y `motion-utils` dentro de las
salidas de primera carga suman 0 KiB en todas las rutas salvo `/coches-segunda-mano/[slug]` (108.2 KiB).

### Transferencia real (`next start`, gzip)

| Ruta | Scripts | Transferido (gzip) | Descomprimido | Diferencia (gzip / desc.) |
|---|---:|---:|---:|---:|
| `/` | 16 | 253.8 | 791.3 | **−39.3 / −117.0** |
| `/coches-segunda-mano` | 18 | 279.7 | 886.1 | **−39.3 / −116.9** |
| ficha de coche | 17 | 295.7 | 923.3 | **−3.1 / −8.3** |
| `/contacto` | 18 | 292.2 | 933.9 | **−39.3 / −116.9** |
| `/gestion-de-venta` | 17 | 258.0 | 816.2 | **−39.2 / −117.0** |
| `/renting` | 15 | 234.4 | 740.1 | **−39.3 / −117.0** |
| `/cargadores` | 14 | 228.6 | 723.3 | **−39.3 / −116.9** |
| `/sign-in` | 11 | 218.4 | 711.5 | −0.1 / 0 |

Siguientes candidatos: el chatbot (~40 KiB en todas las públicas, T-20c), framer-motion en la galería de la ficha
(~108 KiB, T-20d), embla en la portada (~17 KiB) y `zod` + `react-hook-form` en contacto (T-21).

## Después de T-20c (2026-12-22)

Cambios: el chatbot se carga bajo demanda. En la primera carga solo va la isla `GlobalChatButton` (botón flotante,
tooltip y el skeleton del popup). `ChatBotPopupWrapper`, `ChatBot`, el store (zustand) y los flujos (con las
referencias a sus Server Actions) van en un chunk aparte que se pide con `next/dynamic` (`ssr: false`) por intención
(`pointerenter`, `focus` o `pointerdown` sobre el botón) y, como muy tarde, al abrir. Mientras llega se ve un skeleton
con la misma caja que el popup. El popup pasa a ser un `<dialog>` modal (Escape, foco y fondo inerte nativos).
El tooltip de Radix sigue en la primera carga porque también lo usa el navbar.

Línea base: el snapshot `t20c-before` (commit 04dc197) da las mismas cifras que `t20b-after` (±0,4 KiB), y la
transferencia real de partida es la de «Después de T-20b» (±0,3 KiB).

### Analizador (snapshot `t20c-after`)

| Ruta | Chunks | Descomprimido | Comprimido atribuido | Diferencia (desc./comp.) | Paquetes más pesados |
|---|---:|---:|---:|---:|---|
| `/` | 16 | 656.4 | 259.9 | **−31.6 / −10.9** | next 471.0/181.3, tailwind-merge 23.6/7.4, embla-carousel 16.3/6.6, pods/home 14.0/6.3, common/components 15.2/6.2 |
| `/coches-segunda-mano` | 18 | 751.2 | 295.2 | **−31.7 / −10.9** | next, pods/car-catalog 49.7/20.8, common/components 24.1/10.4, sonner 34.4/9.2, tailwind-merge |
| `/coches-segunda-mano/[slug]` | 17 | 787.0 | 322.8 | **−32.8 / −11.7** | next, framer-motion 72.6/32.6, pods/car-detail 45.3/19.2, motion-dom 34.1/18.3, tailwind-merge |
| `/contacto` | 18 | 797.6 | 299.7 | **−32.2 / −11.3** | next, zod 104.7/33.5, react-hook-form 39.9/13.4, sonner 34.4/9.2, tailwind-merge |
| `/gestion-de-venta` | 17 | 680.8 | 263.3 | **−32.2 / −11.4** | next, sonner 34.4/9.2, tailwind-merge, @radix-ui/react-select 19.8/6.7, common/components 13.3/5.5 |
| `/renting` | 15 | 603.1 | 236.4 | **−33.6 / −12.2** | next, tailwind-merge, layouts/site 8.6/4.1, @floating-ui/core 7.4/3.1, @radix-ui/react-tooltip 8.1/3.0 |
| `/cargadores` | 14 | 586.3 | 229.9 | **−33.6 / −12.2** | next, tailwind-merge, layouts/site 8.6/4.1, @floating-ui/core 7.4/3.1, @radix-ui/react-tooltip 8.1/3.0 |
| `/sign-in` | 11 | 607.1 | 225.3 | 0 / 0 | sin cambios (no usa el layout público) |
| `/_not-found` | 8 | 454.5 | 171.8 | 0 / 0 | sin cambios |
| `/dashboard` | 12 | 951.8 | 387.2 | 0 / 0 | sin cambios |
| `/dashboard/vehiculos` | 20 | 1152.6 | 412.9 | 0 / 0 | sin cambios |

Comprobación con el mismo export: en las salidas de primera carga de las rutas públicas, `src/pods/chatbot` pasa de
39.5/14.8 KiB a 2.2 KiB comprimidos (`GlobalChatButton`, `ChatPopupPlaceholder` y `chatbot.popup.ts`). `ChatBot.tsx`,
`ChatBotPopupWrapper.tsx`, `chatbot.store.ts`, `chatbot.flow.ts`, `flows/*` y las referencias a
`api/chatbot.actions.ts` solo aparecen en salidas del grupo `async` (~14 KiB comprimidos). `next` sube 4.4 KiB
descomprimidos por el código de `next/dynamic` (antes no se usaba en las rutas públicas).

### Transferencia real (`next start`, gzip)

| Ruta | Scripts | Transferido (gzip) | Descomprimido | Diferencia (gzip / desc.) |
|---|---:|---:|---:|---:|
| `/` | 16 | 244.4 | 759.7 | **−9.6 / −32.0** |
| `/coches-segunda-mano` | 18 | 270.3 | 854.5 | **−9.5 / −31.9** |
| ficha de coche | 17 | 285.9 | 890.6 | **−9.9 / −33.1** |
| `/contacto` | 18 | 282.5 | 901.7 | **−9.8 / −32.5** |
| `/gestion-de-venta` | 17 | 248.3 | 784.1 | **−9.8 / −32.4** |
| `/renting` | 15 | 224.4 | 706.5 | **−10.1 / −33.9** |
| `/cargadores` | 14 | 218.5 | 689.7 | **−10.2 / −33.9** |
| `/sign-in` | 11 | 218.4 | 711.5 | 0 / 0 |

Comprobado con Playwright sobre `next start`: en la primera carga de `/`, `/renting` y `/contacto` ningún script contiene
el código del chat. Al abrir se descarga un chunk y el chat aparece, y al reabrir no se descarga nada. Con la red
limitada (latencia de 560 ms y 1,6 Mbit/s), si no hay precarga el chat tarda 1333 ms en verse desde el clic. Con el
ratón encima del botón 1,5 s antes, tarda 810 ms.

Siguientes candidatos: framer-motion en la galería de la ficha (~108 KiB, T-20d), embla en la portada (~17 KiB) y
`zod` + `react-hook-form` en contacto (T-21).

## Después de T-20d (2026-12-22)

Cambios en la ficha (`pods/car-detail`): la galería deja framer-motion y el diálogo de Radix. El deslizamiento de la
imagen (principal y visor) es una transición CSS: la capa que entra parte de `@starting-style` (desplazada 100 % hacia
el lado de la dirección, transparente y al 98 %) y la que sale transiciona al lado contrario y se retira en
`transitionend`; todo bajo `motion-safe`. El visor es un `<dialog>` modal nativo con fundido y zoom del 95 % (zoom solo
con `motion-safe`) mediante `@starting-style` y `transition-behavior: allow-discrete` para `display`/`overlay`, y
`overscroll-behavior` en el diálogo y su `::backdrop` en lugar de bloquear el `overflow` del `body`. La imagen
principal inicial se prerenderiza visible con `fetchpriority="high"` y `loading="eager"` (antes salía con `opacity-0`
hasta hidratar). Pasan a servidor `CarFeatures`, `CarContact`, `CarInfo` (las pestañas siguen siendo la isla de
shadcn), `CarDimensionsPerformance`, `CarLocationInfo` (llamar y «Cómo llegar» son enlaces), `CarLocationMap` (iframe
con `loading="lazy"`, sin librería de mapas) y `SellCarBanner`. Quedan dos islas: `CarGallery` y
`CarFinancingSimulator` (que ahora recibe solo los dos precios). `framer-motion` se desinstala: ya no lo importa nadie.

Línea base: el snapshot `t20d-before` (commit e648515) da las cifras de `t20c-after` (±0,1 KiB) y la transferencia real
de partida coincide con «Después de T-20c».

### Analizador (snapshot `t20d-after`)

| Ruta | Chunks | Descomprimido | Comprimido atribuido | Diferencia (desc./comp.) | Paquetes más pesados |
|---|---:|---:|---:|---:|---|
| `/` | 16 | 656.4 | 260.0 | 0 / +0.1 | sin cambios |
| `/coches-segunda-mano` | 19 | 751.4 | 295.3 | +0.2 / +0.1 | sin cambios (un chunk más por el reparto de módulos compartidos) |
| `/coches-segunda-mano/[slug]` | 15 | 622.4 | 246.1 | **−164.6 / −76.7** | next 470.7/181.2, tailwind-merge 23.6/7.4, pods/car-detail 16.9/7.9, layouts/site 8.6/4.1, common/components 7.8/3.2, lucide-react 5.0/3.2, @floating-ui/core 7.4/3.1 |
| `/contacto` | 18 | 797.6 | 299.8 | 0 / +0.1 | sin cambios |
| `/gestion-de-venta` | 17 | 680.7 | 263.4 | −0.1 / +0.1 | sin cambios |
| `/renting` | 15 | 603.1 | 236.5 | 0 / +0.1 | sin cambios |
| `/cargadores` | 14 | 586.2 | 230.0 | −0.1 / +0.1 | sin cambios |
| `/sign-in` | 11 | 607.1 | 225.3 | 0 / 0 | sin cambios |
| `/_not-found` | 8 | 454.5 | 171.8 | 0 / 0 | sin cambios |
| `/dashboard` | 12 | 951.7 | 387.2 | −0.1 / 0 | sin cambios |
| `/dashboard/vehiculos` | 20 | 1152.7 | 412.9 | +0.1 / 0 | sin cambios |

En la ficha desaparecen de la primera carga `framer-motion` (72.6/32.6), `motion-dom` (34.1/18.3), `motion-utils`
(1.6/1.2), `@radix-ui/react-dialog` (5.4/1.9), `react-remove-scroll` + `react-remove-scroll-bar` (7.5/3.4),
`aria-hidden`, `use-sidecar`, `react-style-singleton` y `@radix-ui/react-focus-guards`; `pods/car-detail` pasa de
45.3/19.2 a 16.9/7.9 KiB. Comprobación con el mismo export: ningún registro del export contiene `framer-motion` (ni en
primera carga ni en grupos `async`) en ninguna ruta, pública o del dashboard.

### Transferencia real (`next start`, gzip)

| Ruta | Scripts | Transferido (gzip) | Descomprimido | Diferencia (gzip / desc.) |
|---|---:|---:|---:|---:|
| `/` | 16 | 244.3 | 759.7 | −0.1 / 0 |
| `/coches-segunda-mano` | 19 | 270.9 | 854.6 | +0.6 / +0.1 |
| ficha de coche | 15 | 230.9 | 725.9 | **−55.0 / −164.7** |
| `/contacto` | 18 | 282.4 | 901.7 | −0.1 / 0 |
| `/gestion-de-venta` | 17 | 248.1 | 784.0 | −0.2 / −0.1 |
| `/renting` | 15 | 224.2 | 706.5 | −0.2 / 0 |
| `/cargadores` | 14 | 218.4 | 689.7 | −0.1 / 0 |
| `/sign-in` | 11 | 218.5 | 711.5 | +0.1 / 0 |

Comprobado con Playwright sobre `next start` (ficha con 7 imágenes, a 375 y 1280 px, con y sin movimiento reducido): la
imagen principal está en el HTML inicial con `fetchpriority="high"` y es el elemento LCP; botones, miniaturas y flechas
del teclado cambian la imagen; el visor abre como modal con el foco en «Cerrar galería», navega con flechas y botones,
se cierra con Escape y el foco vuelve a «Expandir imagen»; con movimiento reducido no hay transiciones de
`translate`/`scale`; el mapa aparece (caja de 300 px); el simulador recalcula la cuota; CLS de la ficha 0.

Siguientes candidatos: embla en la portada (~17 KiB) y `zod` + `react-hook-form` en contacto (T-21).

## Después de T-20e (2026-12-22)

Cambios en el catálogo (`pods/car-catalog`): `CarCatalog` pasa a componente de servidor y renderiza la cabecera, el
contador (`role="status"`), las tarjetas de las dos vistas, el estado vacío, los skeletons y la paginación. Quedan
islas pequeñas: `CatalogShell` (navegación por URL con `useTransition`, vista y panel móvil; recibe los resultados
como `children`), `CarFilters` (lateral y panel), `ViewToggle`, `FiltersButton`, `SortSelect` y `CatalogResults`
(elige la vista y pinta el skeleton mientras `isPending`; recibe tarjetas y skeletons ya renderizados). Fuera
`CatalogClient`, `CarList` y el store de zustand (la vista es estado de React derivado del ancho con
`useSyncExternalStore`). El aviso de rango inválido deja el toast: es un error junto al campo (`aria-invalid` y
`aria-describedby` mientras se ve, anunciado en una región `aria-live="polite"` del panel), así que el catálogo ya no
monta `<Toaster />` ni carga sonner. Los tres filtros de rango son un único `RangeFilter`. El panel móvil es un
`<dialog>` modal (foco en «Cerrar filtros», Escape, foco de vuelta a «Abrir filtros») sin bloquear el `overflow` del
`body`. No se usa `next/dynamic`: los filtros ya se renderizan en el lateral de escritorio y en el HTML, así que diferir
el panel móvil no quitaría nada de la primera carga.

Línea base: snapshot `t20e-before` (commit 10aac82) y transferencia real de HEAD con `next start`.

### Analizador (snapshot `t20e-after2`)

| Ruta | Chunks | Descomprimido | Comprimido atribuido | Diferencia (desc./comp.) | Paquetes más pesados |
|---|---:|---:|---:|---:|---|
| `/` | 16 | 657.1 | 260.4 | 0 / 0 | sin cambios |
| `/coches-segunda-mano` | 18 | 697.1 | 277.2 | **−55.1 / −18.5** | next 470.7/181.2, pods/car-catalog 40.3/17.2, tailwind-merge 23.6/7.4, @radix-ui/react-select 19.8/6.7, common/components 15.4/6.4, lucide-react 9.3/5.9, layouts/site 8.4/3.9 |
| `/coches-segunda-mano/[slug]` | 15 | 623.4 | 246.5 | −0.2 / −0.1 | sin cambios |
| `/contacto` | 18 | 798.3 | 300.2 | −0.1 / 0 | sin cambios |
| `/gestion-de-venta` | 18 | 681.7 | 263.7 | +0.2 / −0.1 | sin cambios (un chunk más por el reparto de módulos compartidos) |
| `/renting` | 15 | 603.9 | 236.9 | 0 / 0 | sin cambios |
| `/cargadores` | 14 | 587.0 | 230.4 | 0 / 0 | sin cambios |
| `/sign-in` | 11 | 607.1 | 225.3 | 0 / 0 | sin cambios |
| `/_not-found` | 8 | 454.5 | 171.8 | 0 / 0 | sin cambios |
| `/dashboard` | 12 | 951.7 | 387.1 | 0 / −0.1 | sin cambios |
| `/dashboard/vehiculos` | 20 | 1152.7 | 412.9 | 0 / 0 | sin cambios |

En el catálogo desaparecen de la primera carga `sonner` (34.5/9.2 en el informe; 35.7/9.8 KiB contando sus registros
`part`) y la parte de zustand propia del pod (queda 0.6/0.4 KiB que comparte el chatbot); `pods/car-catalog` pasa de
49.8/20.9 a 40.3/17.2 KiB (`CatalogClient` 10.0, `CarCardList` 7.6 y `CarList` 3.3 KiB descomprimidos salen del
cliente) y `common/components` de 24.1/10.4 a 15.4/6.4 KiB (`CarCardGrid`, `Pagination`, `CarCardSkeleton`).

### Transferencia real (`next start`, gzip)

| Ruta | Scripts | Transferido (gzip) | Descomprimido | Diferencia (gzip / desc.) |
|---|---:|---:|---:|---:|
| `/` | 16 | 244.6 | 760.5 | 0 / 0 |
| `/coches-segunda-mano` | 18 | 256.4 | 800.4 | **−14.8 / −55.0** |
| ficha de coche | 15 | 231.3 | 726.9 | 0 / −0.2 |
| `/contacto` | 18 | 282.7 | 902.5 | 0 / 0 |
| `/gestion-de-venta` | 17 → 18 | 249.0 | 784.9 | +0.5 / +0.1 |
| `/renting` | 15 | 224.5 | 707.3 | 0 / 0 |
| `/cargadores` | 14 | 218.7 | 690.4 | 0 / 0 |
| `/sign-in` | 11 | 218.5 | 711.5 | 0 / 0 |

(Base de esta tabla: HEAD 10aac82 medido el mismo día con el mismo método: catálogo 19 scripts, 271.2 / 855.4 KiB.)

Coste en el HTML: las tarjetas viajan ahora en el payload RSC ya renderizadas, y de las dos vistas (lista y
cuadrícula), porque la vista se elige en el cliente. El HTML del catálogo sin filtros pasa de 21.6 a 29.5 KiB gzip
(148.8 → 372.0 KiB descomprimidos); Next 16.4 incluye además el payload de la página dos veces en el HTML (ya pasaba
antes con las props de `CatalogClient`). Balance de bytes transferidos: −14.8 KiB de JS y +7.9 KiB de HTML
(−6.9 KiB gzip); el HTML no se compila ni se ejecuta, el JS sí. Reducir el HTML pide una sola tarjeta que cambie de
forma con CSS según la vista (pendiente).

Comprobado con Playwright sobre `next start` frente a HEAD (375 y 1280 px): listado en el HTML sin JavaScript;
marca, modelo, estado, carrocería, combustible, color, ubicación, combinación O/Y y los tres rangos cambian la URL y dan
el mismo contador y las mismas tarjetas que HEAD; orden; conmutador de vista; skeleton con el listado inerte al
retrasar la respuesta RSC; rango inválido con el error junto al campo; «Eliminar filtros»; panel móvil modal con el
foco correcto y botones de 44 px; CLS de carga 0 en ambas anchuras (igual que HEAD); capturas a página completa
idénticas píxel a píxel a HEAD en 4 URLs por anchura.

## Después de T-21a (2026-12-22)

Cambios: el formulario de contacto es un `<form action>` con `useActionState` y la Server Action recibe `FormData`;
sin react-hook-form, zodResolver ni la validación con Zod en el cliente (Zod solo en el servidor), y sin toasts: el
resultado se muestra en la página, así que el `<Toaster />` (sonner) deja de montarse en `/contacto`. El estado y los
límites del formulario viven en `contact.vm.ts`, sin dependencias, para que la isla no importe `contact.schema.ts`.

### Analizador (snapshots `t21a-before`, sobre 955e657, y `t21a-after`)

| Ruta | Chunks | Descomprimido | Comprimido atribuido | Diferencia (desc./comp.) | Paquetes más pesados |
|---|---:|---:|---:|---:|---|
| `/contacto` (antes) | 18 | 798.3 | 300.2 | — | next 471.2/181.5, zod 104.7/33.5, react-hook-form 39.9/13.4, sonner 34.4/9.2, tailwind-merge 23.6/7.4, common/components 13.2/5.8 |
| `/contacto` (después) | 15 | 611.5 | 241.0 | **−186.8 / −59.2** | next 471.1/181.5, tailwind-merge 23.6/7.4, common/components 9.3/4.4, layouts/site 8.4/3.9, @floating-ui/core 7.4/3.1 |

Salen de la primera carga `zod`, `react-hook-form`, `@hookform/resolvers` y `sonner`; el pod de contacto queda en
4.5/2.1 KiB (`ContactForm` 4.2/1.9). El resto de rutas no cambia (±0.2 KiB de reparto de chunks compartidos en
`/gestion-de-venta` y `/dashboard/vehiculos`).

### Transferencia real (`next start`, gzip)

| Ruta | Scripts | Transferido (gzip) | Descomprimido | Diferencia (gzip / desc.) |
|---|---:|---:|---:|---:|
| `/contacto` (antes, 955e657) | 18 | 282.7 | 902.5 | — |
| `/contacto` (después) | 15 | 227.2 | 714.8 | **−55.5 / −187.7** |

Comprobado con Playwright sobre `next start` (375 y 1280 px, con y sin JavaScript), enviando **solo datos inválidos**:
errores en español junto a cada campo con `aria-invalid` y `aria-describedby`, valores conservados, foco en el primer
campo con error, respuesta con la página completa sin JavaScript, sin Toaster, sin scroll horizontal a 375 px y
campos de 44 px (botón de 48 px). El camino de éxito y el fallo del correo se prueban con Vitest y el correo simulado.

Siguientes candidatos: embla en la portada (~17 KiB) y sonner + validación en el cliente en venta (T-21b).

## Después de T-21b (2026-12-22)

Cambios en venta (`pods/sell-car`): el formulario ya era un `<form action>` con `useActionState`, pero el resultado solo
salía en un toast y los errores de Zod estaban en inglés. Ahora sigue el patrón de contacto: estado, límites y mensajes
en `sell-car.vm.ts` (sin dependencias), Zod solo en el servidor con mensajes en español, el resultado en una región
`role="status"` del propio formulario y sin `<Toaster />` (sonner) en `/gestion-de-venta`. El año pasa de un `Select` de
Radix a un campo de texto con `inputmode="numeric"`, y el combustible a un `<select>` nativo (el de Radix no se puede
abrir sin JavaScript), así que `@radix-ui/react-select` también sale de la ruta.

### Analizador (snapshots `t21b-before`, sobre 7e98f81, y `t21b-after`)

| Ruta | Chunks | Descomprimido | Comprimido atribuido | Diferencia (desc./comp.) | Paquetes más pesados |
|---|---:|---:|---:|---:|---|
| `/gestion-de-venta` (antes) | 17 | 681.5 | 263.7 | — | next 471.1/181.5, sonner 34.4/9.2, tailwind-merge 23.6/7.4, @radix-ui/react-select 19.8/6.7, common/components 13.3/5.4, layouts/site 8.4/3.9, lucide-react 5.5/3.6 |
| `/gestion-de-venta` (después) | 15 | 598.2 | 235.8 | **−83.3 / −27.9** | next 471.1/181.5, tailwind-merge 23.6/7.4, layouts/site 8.4/3.9, pods/sell-car 7.7/3.3, common/components 7.5/3.5, @floating-ui/core 7.4/3.1, @radix-ui/react-tooltip 8.1/3.0 |

Salen de la primera carga `sonner` y `@radix-ui/react-select` (con sus dependencias propias). `@floating-ui` y el
tooltip de Radix se quedan porque los usa el layout público. El resto de rutas no cambia (±0.1 KiB en
`/dashboard/vehiculos`).

### Transferencia real (`next start -p 3202`, gzip)

| Ruta | Scripts | Transferido (gzip) | Descomprimido | Diferencia (gzip / desc.) |
|---|---:|---:|---:|---:|
| `/gestion-de-venta` (antes, 7e98f81) | 17 | 248.3 | 784.8 | — |
| `/gestion-de-venta` (después) | 15 | 223.1 | 701.6 | **−25.2 / −83.2** |

Comprobado con Playwright sobre `next start` (375 y 1280 px, con y sin JavaScript), enviando **solo datos inválidos**
(el nombre siempre con 1 carácter): errores en español junto a cada campo con `aria-invalid` y `aria-describedby`,
valores conservados (también el combustible elegido), foco en el primer campo con error, sin Toaster, sin scroll
horizontal a 375 px y campos de 44 px (botón de 48 px). El camino de éxito y el fallo del correo se prueban con Vitest
y el correo simulado. La ruta sigue siendo estática (○).

Siguientes candidatos: embla en la portada (~17 KiB). `react-hook-form` y `@hookform/resolvers` ya solo se usan en los
formularios del dashboard y en `ui/form.tsx`.

## Después de T-22b (2026-12-22)

Cambios en la portada (`pods/home`): los carruseles de coches, cargadores y centros dejan Embla y usan scroll
horizontal nativo con `scroll-snap` (`ScrollCarousel`), con flechas y puntos como mejora progresiva; la cuadrícula de
escritorio de coches y cargadores la decide el CSS (`lg:grid`) en lugar de `useMediaQuery`, así que el primer HTML ya
es la cuadrícula. Sale el store de zustand de la portada (zustand sigue en el chatbot). Testimonios con pausa, puntos
de 44 px y avatares con `next/image`; hero con `getImageProps` (WebP/AVIF por anchura en vez de PNG de 0.8–1.3 MB).

### Analizador (snapshots `t22b-before`, sobre 2886d6c, y `t22b-after`)

| Ruta | Chunks | Descomprimido | Comprimido atribuido | Diferencia (desc./comp.) | Paquetes más pesados |
|---|---:|---:|---:|---:|---|
| `/` (antes) | 16 | 657.1 | 260.4 | — | next 470.7/181.2, tailwind-merge 23.6/7.4, embla-carousel 16.3/6.6, pods/home 14.0/6.3, common/components 15.2/6.3, layouts/site 8.4/3.9, @radix-ui/react-slider 10.0/3.9 |
| `/` (después) | 16 | 639.5 | 253.3 | **−17.6 / −7.1** | next 470.7/181.2, pods/home 19.1/8.4, tailwind-merge 23.6/7.4, common/components 10.2/4.3, lucide-react 6.1/4.0, layouts/site 8.4/3.9, @radix-ui/react-slider 10.0/3.9 |

Salen de la primera carga de `/` `embla-carousel` (16.3/6.6), `embla-carousel-reactive-utils`, `ui/carousel.tsx` y zustand (0.6/0.4); `pods/home`
crece 5.1/2.1 KiB (las dos islas de carrusel). El resto de rutas no cambia (±0.1 KiB). `embla-carousel-react` ya no
lo importa ninguna ruta: solo `ui/carousel.tsx`.

### Transferencia real (`next start -p 3205`, gzip)

| Ruta | Scripts | Transferido (gzip) | Descomprimido | Diferencia (gzip / desc.) |
|---|---:|---:|---:|---:|
| `/` (antes, 2886d6c) | 16 | 244.7 | 760.5 | — |
| `/` (después) | 16 | 237.9 | 742.9 | **−6.8 / −17.6** |

### Imagen del hero y Web Vitals (Playwright, `next start`)

Red simulada de 1.6 Mbit/s y 150 ms de latencia y CPU ×4. La LCP de Chrome es el lema del hero (texto), no la foto:
Chrome no la cuenta porque ocupa toda la ventana y queda detrás del degradado.

| Medida | 375 px antes | 375 px después | 1280 px antes | 1280 px después |
|---|---:|---:|---:|---:|
| Imagen del hero (KiB transferidos) | 772 (PNG) | 8 (WebP 750w) | 1272 (PNG) | 18 (WebP 1920w) |
| Fin de descarga de la imagen del hero | 7872 ms | 1077 ms | 10477 ms | 1334 ms |
| LCP | 1196 ms | 1136 ms | 1204 ms | 1144 ms |
| CLS de carga (ventana visible) | 0.0014 | 0.0014 | 0.0018 | 0.0018 |

El CLS restante es de las fuentes del hero, igual que antes. Altura de las secciones sin y con JavaScript a 1280 px:
antes coches 757 → 787 px y cargadores 854 → 958 px (el carrusel del HTML se cambiaba por la cuadrícula al hidratar);
después 787/787 y 958/958. Con una ventana tan alta como la página y CPU ×6, CLS 0 a 375 y 1280 px, con y sin
`prefers-reduced-motion`. Ya no hay `<link rel="preload">` de los avatares de randomuser.me ni de las imágenes de
renting, dudas y venta (bajo el pliegue: tenían `priority`).

## Después de T-22c (2026-12-22)

Navbar y footer: indicador de navegación con `useLinkStatus` (isla `LinkPendingHint` dentro de los enlaces del navbar
y del menú móvil), Invoker Commands en el menú y sin `<link rel="preload">` del logo.

### Transferencia real (`next start -p 3207`, gzip)

| Ruta | Scripts | Antes (cd3441b) gzip / desc. | Después gzip / desc. | Diferencia (gzip / desc.) |
|---|---:|---:|---:|---:|
| `/` | 16 | 237.9 / 742.9 | 238.4 / 744.3 | +0.5 / +1.4 |
| `/renting` | 15 | 224.6 / 707.2 | 225.1 / 708.6 | +0.5 / +1.4 |
| `/coches-segunda-mano` | 18 | 256.7 / 800.3 | 257.2 / 801.7 | +0.5 / +1.4 |

Mismo número de scripts; el aumento es el componente del indicador y la lógica de Invoker Commands del menú, que
van en el chunk del layout público (igual en todas las rutas).

## Después de T-22d2 (2026-12-22)

Catálogo (`pods/car-catalog`): una sola tarjeta por coche (`CatalogCarCard`) y un solo skeleton para las dos vistas,
en lugar de enviar en el payload las tarjetas y los skeletons de lista y de cuadrícula. La forma la decide el CSS con
container queries (`@container` en la tarjeta y `lg:@lg:`: lista si la tarjeta mide 32rem o más desde 1024 px); la
vista elegida solo cambia las columnas del listado (`data-view` en `CatalogResults`). Sin fundido de entrada en
`CatalogShell`. La primera foto del listado (la LCP) va sin `loading="lazy"` y con `fetchPriority="high"`, y todas
llevan `sizes`. La portada no cambia (`CarCardGrid` sigue siendo suya; `CarCardSkeleton` de `common`, que ya solo
usaba el catálogo, sale).

### Documento HTML (`next start -p 3212`, `curl`, base bf9522b)

| Ruta | Antes desc. / gzip | Después desc. / gzip | Diferencia (desc. / gzip) |
|---|---:|---:|---:|
| `/coches-segunda-mano` | 389.0 / 30.8 | 330.5 / 28.6 | **−58.5 / −2.2** |
| `/coches-segunda-mano?sort=price-asc` | 389.1 / 30.7 | 330.4 / 28.5 | **−58.7 / −2.2** |
| `/` | 334.8 / 38.4 | 334.8 / 38.4 | 0 / 0 |

El HTML del catálogo son unos 120 KiB de marcado más el payload RSC, que Next 16.4 incluye dos veces (~105 KiB
cada copia); en cada copia las 12 tarjetas ocupan ~4 KiB cada una (sobre todo nombres de clase y props de
`next/image`). Lo que queda por encima de la cifra anterior a T-20e (148.8 KiB) es esa duplicación del payload y las
opciones de los filtros, no las vistas.

### JavaScript (transferencia real, mismos scripts del HTML)

| Ruta | Scripts | Antes gzip / desc. | Después gzip / desc. | Diferencia (gzip / desc.) |
|---|---:|---:|---:|---:|
| `/coches-segunda-mano` | 18 | 256.1 / 796.0 | 256.5 / 797.0 | +0.4 / +1.0 |
| `/` | 16 | 238.4 / 744.4 | 238.4 / 744.4 | 0 / 0 |

El aumento es el reconocimiento del clic en los enlaces del listado (paginación, «Ir a la primera página»,
«Limpiar filtros») para mostrar el skeleton (`car-catalog.pending.ts`).

### Web Vitals del catálogo (Playwright, `next start`)

Red simulada de 1.6 Mbit/s y 150 ms de latencia y CPU ×4, mediana de 3 cargas:

| Medida | 375 px antes | 375 px después | 1280 px antes | 1280 px después |
|---|---:|---:|---:|---:|
| FCP | 1088 ms | 1092 ms | 1100 ms | 1092 ms |
| LCP (foto de la primera tarjeta) | 3088 ms | 1648 ms | 2112 ms | 2092 ms |
| CLS de carga | 0.0003 | 0 | 0.0156 | 0.0156 |

Sin red simulada, CLS con la respuesta RSC retrasada 1,5 s (antes → después):

| Acción | 375 px | 1280 px |
|---|---:|---:|
| Cambiar el orden | 0.3073 → **0** | 0.4295 → **0** |
| Aplicar un filtro | 0 → 0.0002 | 0 → 0.0001 |
| Enlace del listado («Ir a la primera página») | 0 → 0 (antes sin skeleton; ahora con skeleton) | 0 → 0 (ídem) |
| Cambiar de vista (conmutador) | — | 0 → 0 |

El CLS al ordenar venía de las tarjetas que se reutilizaban (misma `key`) y cambiaban de sitio al llegar la respuesta:
ahora el listado se monta de nuevo con cada búsqueda confirmada. El CLS de carga que queda a 1280 px con red lenta
(0.0156) es el `h1`, que pasa a dos líneas al cargar la fuente (igual que antes).

Quitar el fundido destapó otro desplazamiento de 0.0422 a 1280 px: la animación `accordion-down` del filtro «Marca y
modelo» (abierto por defecto) se ejecutaba en el HTML antes de hidratar, de 0 a una altura sin medir
(`--radix-collapsible-content-height` solo existe cuando Radix la mide en el cliente; Radix ya evita la animación de
montaje, pero solo tras hidratar), y empujaba los demás filtros; antes no contaba porque el contenedor estaba a
opacidad 0. Arreglo en `styles/animations.css`: sin altura medida en el `style`, el contenido del acordeón no anima.
Al abrir y cerrar después sigue animando (comprobado en el lateral del catálogo y en las FAQ de contacto y renting);
CLS al hidratar 0 a 375 y 1280 px con y sin `prefers-reduced-motion`. En `ui/accordion` las transiciones del
disparador y del chevron pasan a `motion-safe:`. Las FAQ de `/contacto` y `/renting`, idénticas píxel a píxel.

Sin JavaScript: contenedor con opacidad 1 desde el primer pintado (antes 0 durante el fundido) y, a 375 px, la
cuadrícula (antes se servía la lista sin altura de foto y se cambiaba a cuadrícula al hidratar). Capturas a página
completa antes y después a 375 y 1280 px en las dos vistas: mismas alturas de página y diferencias solo dentro de las
fotos (otra anchura del `srcset` por `sizes`); la portada, idéntica píxel a píxel.
