# Plan de refactor de lebauto → Next.js 16 + React 19, pods y equipo de agentes

## Contexto
`lebauto-master` es la web de un concesionario de coches de segunda mano y vehículos eléctricos. Tiene catálogo con filtros, ficha de coche, cargadores, renting, venta de coche, contacto, chatbot guiado y un dashboard de administración con Supabase. Se hizo hace un año con Next 15.2 y tiene problemas:

- **Dependencias:** `react: "latest"`; 14 paquetes sin usar (next-auth, langchain, openai, postgres, bcrypt, pdf-parse…); `pnpm` instalado como dependencia de la app.
- **Datos:** una capa de datos de 753 líneas en `src/app/supabase/supabase.ts` que usa el cliente de **navegador** también en el servidor; consultas N+1 en `fetchCars`; el filtrado está repetido en el servidor y en el cliente.
- **Renderizado:** 82 ficheros `"use client"`, con datos cargados en `useEffect` en la home y en el dashboard. No hay invalidación de caché. El middleware llama a `getUser()` en cada página pública.
- **Seguridad:** `/api/chat` es público y sin límite; los emails meten HTML sin escapar; hay open redirects en `auth/callback` y `forgotPasswordAction`; el dashboard escribe con la clave anon desde el navegador.
- **Calidad:** no hay lint, tests ni git. El dashboard usa datos mock. Hay ficheros de hasta 879 líneas.

**Objetivo:** dejarlo como el Recetario, con Next 16 y React 19.2+, arquitectura por pods (diapositivas de Lemoncode), Tailwind 4 + shadcn, Supabase con RLS y migraciones, tests y el equipo **Orquestador → develop ⇄ testing** con skills y Context7.

**Decisiones tomadas:**
- Tailwind 4 + shadcn.
- Refactor in situ, por fases.
- Se mantiene el proveedor de IA actual (OpenRouter + Hugging Face).
- Se copia el sistema de agentes del Recetario, con push a GitHub.

---

## Fase 0 — Infraestructura del equipo de agentes (la primera tarea la hago yo)
Se copia de `~/Documents/prueba-speed-paradigm/recetario` y se adapta a lebauto.

1. `git init`, añadir `.gitignore` (más `.env*`, `.next`, `test-results`), hacer un commit "baseline" del estado actual y crear un repo privado en GitHub (te confirmaré el nombre antes de crearlo y de hacer el primer push).
2. **`CLAUDE.md` (Orquestador):** el mismo flujo (spec → develop → testing → bucle de 3 vueltas como máximo → `docs/AGENT_LOG.md` → commit + push). Cambian la sección "Proyecto" (stack: Tailwind 4 + shadcn en lugar de CSS Modules; pnpm) y los comandos.
3. **`AGENTS.md`:** el bloque `nextjs-agent-rules` (lo regenera `next dev` 16).
4. **`.claude/agents/develop.md` y `testing.md`:** copiados con estos cambios:
   - En "UI", D-20…D-26 pasan a decir "Tailwind 4 + componentes shadcn en `src/common/components/ui`" en lugar de CSS Modules.
   - Se añaden directrices nuevas para lebauto:
     - **D-15:** emails con el HTML escapado y sin open redirects.
     - **D-16:** endpoints públicos (chat, leads) con validación Zod, honeypot y límite de peticiones.
     - **D-29:** imágenes siempre con `next/image` y `sizes`, y las fuentes con `next/font`.
     - **D-35:** ningún fichero de más de ~300 líneas.
5. **`.claude/skills/`:** se copian del Recetario:
   - `pods-architecture`, `supabase-best-practices`, `spec-driven-development`, `ux-loading-and-motion`, `nextjs-rendering-strategy`, `context7-docs`.
   - `modern-web-guidance` y las oficiales de Next: `next-bundle-optimizer`, `next-dev-loop`, `next-cache-components-adoption`, `next-cache-components-optimizer`. Estas se reinstalan con `npx skills add … --copy` para fijarlas en `skills-lock.json`.
   - Se ajusta `pods-architecture`: en Next 16 el **container es un Server Component async** que carga los datos y solo las islas interactivas son `'use client'`. La skill del Recetario dice que el container es `'use client'`, y eso está obsoleto con RSC.
   - Se crea una skill nueva, **`tailwind-shadcn`**: tokens en `@theme`, `cn()`, cómo añadir componentes con `npx shadcn@latest add` y cuándo hacer una isla de cliente.
6. **`.mcp.json`** con Context7 (igual que en el Recetario). **`.env.example`** con los nombres de variables (sin valores): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`, `DATABASE_URL`, `HUGGINGFACE_API_KEY`, `OPENROUTER_API_KEY`, `CORREO_*`.
7. **`specs/001-lebauto.md`:** la spec del comportamiento actual que hay que conservar, con criterios `AC-n` por funcionalidad (catálogo y filtros, ficha, cargadores, renting, venta, contacto, chatbot, login, CRUD del dashboard). Es la red de seguridad del refactor.

A partir de aquí, cada tarea `T-NN` la ejecuta el Orquestador con develop ⇄ testing.

## Fase 1 — Actualizar la plataforma (T-01 … T-04)
- **T-01 Dependencias:**
  - Fijar versiones: `next@16.x`, `react`/`react-dom@19.2+`, `@types/react@19`, `typescript@5.9`, `zod@4`, `@supabase/ssr` y `supabase-js` en la última versión, `recharts@3`, `lucide-react` en la última versión.
  - **Quitar:** next-auth, postgres (pasa a devDep para los scripts de migración), bcrypt, formidable, node-fetch, langchain, `@langchain/*`, openai, `@huggingface/transformers`, pdf-parse, pdfjs-dist, react-markdown, remark-gfm, `@heroicons/react`, `pnpm`, `next-view-transitions` (se sustituye por `<ViewTransition>` de React).
  - Mover las herramientas de build a devDependencies.
  - Añadir: `server-only`, `vitest`, `@playwright/test`, `eslint@9`, `eslint-config-next@16`, `tsx`, `babel-plugin-react-compiler`.
  - Scripts: `lint`, `typecheck` (`next typegen && tsc --noEmit`), `test`, `test:e2e`, `db:migrate`, `db:check-rls`. Copiar `scripts/migrate.ts`, `check-rls.ts` y `rls-check.ts` del Recetario.
- **T-02 Cambios incompatibles de Next 16:**
  - `src/middleware.ts` → `src/proxy.ts`, con el matcher limitado a `/dashboard/:path*` y `/sign-in`, para que las páginas públicas no esperen a `getUser()`.
  - `params`/`searchParams` como `Promise` tipadas con `PageProps<'/ruta'>` (typegen), quitando los `any` y los `Promise.resolve`.
  - Turbopack ya es el bundler por defecto, así que se quita `--turbopack`.
  - `next.config.ts`: `cacheComponents: true`, `reactCompiler: true`, `typedRoutes: true` e `images.remotePatterns` leyendo el host de la variable de entorno.
  - `viewport` como export del layout raíz (se quita el `<head>` manual y `user-scalable=no`).
- **T-03 Tailwind 4:**
  - Ejecutar `npx @tailwindcss/upgrade`, mover la configuración a `@theme` en `globals.css` (con los breakpoints `xxs`, `xs`, `max500` y `short`) y usar `@tailwindcss/postcss`.
  - `tailwindcss-animate` → `tw-animate-css`. Los colores HSL pasan a oklch.
  - Borrar `tailwind.config.ts` y `autoprefixer`.
- **T-04 shadcn:** reinstalar los 26 componentes de `ui/` con `shadcn@latest` (versión para React 19, sin `forwardRef`, con `data-slot`) y actualizar `components.json` a los nuevos alias (`@/common/components/ui`, `@/common/helpers`).

## Fase 2 — Reestructurar en pods (T-05 … T-12)
Estructura objetivo, según las diapositivas:
```
src/
  app/            → scenes (rutas finas: params → <XContainer/>), route groups (site)(dashboard)(auth)
  layouts/        → site (Navbar + Footer + chat), dashboard (Sidebar + Header), auth (centered)
  core/           → supabase/{server,browser,proxy}.ts · auth/get-user.ts (cache) · mail/ · ai/{embeddings,rag}.ts · env.ts (Zod) — todo 'server-only'
  common/         → components/ui (shadcn) · components/{SubmitButton,FormMessage,Pagination} · hooks/{useDebouncedRange,useMediaQuery,use-mobile} · helpers/{cn,slug,format-price}
  pods/
    home/ car-catalog/ car-detail/ charger-list/ charger-detail/ renting/ sell-car/ contact/ chatbot/
    sign-in/ dashboard-overview/ dashboard-vehicles/ dashboard-chargers/ dashboard-features/
```
Cada pod contiene `api/` (consultas de Supabase o server actions, con `*.api-model.ts`), `*.container.tsx` (servidor), `*.component.tsx`, `*.vm.ts`, `*.mappers.ts` (con tests), `components/` y el barrel `index.ts`.

Qué hay que mover, de forma representativa:
- `src/app/supabase/supabase.ts` se reparte en el `api/` de cada pod.
- `src/app/actions/actions.ts` se reparte en los pods `sell-car/api`, `contact/api`, `chatbot/api` y `sign-in/api`. El transporter de nodemailer, que se crea 5 veces, pasa a un único `core/mail`. Las plantillas de email van a su propio fichero.
- `src/features/*` → `pods/*`. `features/header` → `layouts/site`.
- `src/utils/mappers.ts` → los `*.mappers.ts` de cada pod.
- Los 3 hooks de debounce se unifican en `useDebouncedRange` (hecho en T-05d), y los 3 hooks responsive en `useMediaQuery`.
- Se parten los ficheros gigantes:
  - `VehicleFormDialog` (879 líneas): secciones del formulario más un esquema Zod compartido.
  - `CarFilters` (659 líneas): un componente por filtro, con el estado en la URL.
  - `ChargerFormDialog` y `CarGallery`.
- Se corrigen typos (`ElectricShargers` y `Nvbar`).

Orden: un pod por tarea, empezando por `car-catalog` y `car-detail`, que son el núcleo del negocio. Después vienen los demás pods públicos y por último el dashboard.

## Fase 3 — Datos y Supabase (T-13 … T-17)
- **T-13 Migración baseline:** volcar el esquema actual (`cars`, `car_images`, `car_features`, `features`, `chargers`, `documentos`, `match_documentos`, storage) en `supabase/migrations/0001_baseline.sql`. Después, `0002_rls.sql` con RLS: lectura pública de catálogo y cargadores, y escritura solo para el rol admin. Se usa una tabla `admins` o un claim, y lo comprobará `db:check-rls`. Por último, índices para los filtros (brand, price, year, km, fuel, slug).
- **T-14 Consultas:**
  - En el servidor, siempre el cliente de `core/supabase/server.ts`.
  - Quitar el N+1 con un select con joins: `cars(*, car_images(*), car_features(features(*)))`.
  - Fusionar `fetchCarById` con `fetchCarDetailsBySlug`.
  - **Pendiente de T-07c:** el estado vacío del catálogo no ofrece «limpiar filtros» (AC-7, ya fallaba antes); al pasar el filtrado al servidor hay que cambiar `history.replaceState` por `router.replace` dentro de `startTransition`, recuperar el skeleton de recarga (AC-8) y quitar `filterCars` del cliente; unificar el valor por defecto de precio máximo (el campo muestra 100000 pero se aplica 1000000).
  - Filtrar **solo en el servidor** desde `searchParams`, con paginación por `range()`. **Desde T-07d** la consulta también filtra por estado (`condition`, AC-34: lista con `.in('condition', …)`), con índice si hace falta. Se eliminan `useFilterStore.applyFilters` y la segunda llamada a `fetchCars()` de `LoadingContent.tsx`.
- **T-15 Mutaciones del dashboard:**
  - Server Actions con Zod, autorización del admin en el servidor (`core/auth`) y `updateTag()`/`revalidateTag()` del catálogo o del coche afectado.
  - Las imágenes se suben con signed upload URLs.
  - Se corrige el bug de `deleteCar`, que borra de `car_documents` en lugar de `documentos`.
- **T-16 Dashboard real:** el overview muestra estadísticas reales de la base de datos en lugar de los mocks de `SalesChart`, `VehicleDistributionChart` y `RecentVehicles`.
- **T-17 Auth:** solo Supabase Auth.
  - Se borran las acciones muertas de sign-up y reset que apuntaban a `/protected`, o se rehacen si las quieres.
  - Se validan los `redirect_to` y se elimina el cliente duplicado de `signInAction` y de `AuthButton`.
  - **Pendiente de T-11c:** el error de Supabase en español (AC-22), el título «Sign in» → «Iniciar sesión» (D-25), «Tú contraseña» → «Tu contraseña», el contraste de `FormMessage` (D-24), `aria-invalid`/`aria-describedby` cuando hay error, el `div` sobrante en `SignInForm`, y decidir qué hacer con `signOutAction`, que no se usa.

## Fase 4 — Renderizado y caché con Next 16 (T-18 … T-20)
Siguiendo las skills `nextjs-rendering-strategy` y `next-cache-components-*`:

| Ruta | Estrategia |
|---|---|
| `/`, `/renting`, `/contacto`, `/gestion-de-venta`, `not-found` | Estáticas (○). Las secciones "eléctricos" y "cargadores" de la home pasan a `'use cache'` con `cacheTag('cars')`, sin `useEffect`. |
| `/coches-segunda-mano` | ~~Shell estático + `<Suspense>` con skeleton (PPR)~~ → **render que espera a los datos** (el listado en el HTML, visible sin JS; decisión del humano, T-19) con la consulta cacheada por filtros/orden/página (`'use cache'`, cliente anónimo, `cacheTag('cars')`). El skeleton queda para las recargas en cliente (AC-8). |
| `/coches-segunda-mano/[slug]`, `/cargadores/[slug]` | `generateStaticParams` + `'use cache'` + `cacheTag('cars')`/`cacheTag('chargers')` (una etiqueta global por tabla: el slug cambia al editar, ver `core/cache/tags.ts`) y `cacheLife('hours')`. Slug inexistente → HTTP 404. Metadata y página comparten la consulta. |
| `/dashboard/**` | SSR dinámico con streaming. Se comprueba el usuario en el layout del dashboard (no en el layout raíz). |

- Las islas `'use client'` quedan solo en filtros, galería, simulador de financiación, chatbot, diálogos y gráficos. El objetivo es bajar de 82 a unas 25.
- Se ejecuta `next-bundle-optimizer` y se cargan con `next/dynamic` los paquetes pesados: recharts, el mapa y embla.

## Fase 5 — React 19 y UX (T-21 … T-23)
- **Formularios:** `useActionState` + `useFormStatus` + `<form action>`, que funcionan sin JS. Los errores por campo son accesibles. `useOptimistic` en las tablas del dashboard. React Compiler evita los `useMemo`/`useCallback` manuales.
  **Pendiente de T-11a (requisito de T-21):** mensajes de validación en español en todos los esquemas de formularios (AC-17, D-25; hoy el de venta sale con los textos por defecto de Zod en inglés), `z.flattenError` en lugar de `flatten()` (obsoleto en Zod 4), `aria-invalid`/`aria-describedby` en los errores (D-21) y `autocomplete` en nombre, email y teléfono.
  **Pendiente de T-04b (D-26, `persistent-toast-notifications`):** el resultado de contacto y venta no puede vivir solo en el aviso de sonner, que se cierra solo; hay que mostrarlo también como mensaje en la página.
- **Navegación:** `<ViewTransition>` de React en lugar de `next-view-transitions`. framer-motion → `motion` solo donde aporte (el menú curvo); el resto con CSS y `prefers-reduced-motion`.
- **Modern Web Guidance:** `<dialog>`/popover nativos donde se pueda, `next/image` con `sizes` en todas las imágenes (quedan `<img>` sueltos en `HeroSection`, `TestimonialsSection` y `MotorFilter`), LCP del hero con `preload`, accesibilidad, 375 px y skeletons con la forma del contenido.
  **Pendiente de T-08b (galería de la ficha):** Enter no abre el visor con el foco en la imagen principal; el foco no vuelve al invocador al cerrar; hay dos botones de cerrar; controles anidados en un `role="button"`; el botón de ampliar solo se ve con hover; flechas de 32 px; faltan `role="status"` y `aria-roledescription`; el slide sin reduced motion; Escape duplicado y bloqueo de scroll con `overflow` en `body`. Todo se resuelve al pasar a `<dialog>` nativo.
  **Pendiente de T-03/T-04b:** los avisos de sonner deben usar `popover="manual"` y no cerrarse solos los importantes (MANDATORY de `persistent-toast-notifications`), y la X del aviso debe medir 44 px. Hay que reactivar `animate-spin`/`animate-pulse` con `motion-safe`, poner las animaciones de tw-animate-css con `prefers-reduced-motion` y subir el contraste del scrollbar a 3:1.
- **SEO:** JSON-LD real (hoy tiene teléfono y dirección falsos). Se crea `/cargadores/cargador-opengraph.png`, que no existe, o se genera con `opengraph-image.tsx`. `sitemap.ts` y `robots.ts`.

## Fase 6 — IA y seguridad (T-24 … T-25)
- **T-24 IA (se mantienen OpenRouter y Hugging Face):**
  - `core/ai/` con `server-only`. La clave se lee de forma perezosa, porque hoy lanza un error al importar el módulo.
  - `/api/chat` con Zod, límite de peticiones y errores genéricos.
  - Decidir si se conecta el chatbot RAG a la UI. Hoy nadie llama a `/api/chat`, así que te preguntaré en ese momento.
  - Reindexar `documentos` al editar o borrar un coche.
- **T-25 Seguridad:**
  - Escapar el HTML de los emails, o usar React Email.
  - Honeypot y límite en los leads.
  - Quitar los 15 `console.log` (uno de ellos registra emails).
  - Variables de entorno validadas en `core/env.ts`.

## Fase 7 — Tests y cierre (T-26 …)
- **Vitest:** mappers, esquemas Zod, filtros desde `searchParams` y escapado de emails.
- **Playwright** (`e2e/`): un test por `AC-n` con interfaz (catálogo y filtros, ficha, formularios sin JS, login y CRUD del dashboard con un usuario de prueba `@example.net`, 375 px).
- Actualizar el README (que todavía menciona Prisma).

## Ficheros y recursos que se reutilizan
- Del Recetario: `CLAUDE.md`, `AGENTS.md`, `.claude/agents/{develop,testing}.md`, `.claude/skills/*`, `.mcp.json`, `skills-lock.json`, `scripts/{migrate,check-rls,rls-check}.ts`, `playwright.config.ts`, `vitest.config.mts` y `eslint.config.mjs`.
- De lebauto se conservan, movidos a su pod: `src/lib/supabase/{server,client,middleware}.ts` → `core/supabase`; `src/lib/chat-flows/*` y `chatFlow.ts` → `pods/chatbot`; `src/utils/{chatbot,getHFEmbedding,carDocuments}.ts` → `core/ai`; `src/lib/validations.ts` → los esquemas Zod de cada pod; `src/utils/slug.ts` → `common/helpers`.

## Verificación
Cada tarea se cierra con PASS de testing, que ejecuta:
- `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` y `pnpm test:e2e`.
- Revisión de la tabla de rutas de `next build`: las rutas estáticas con ○ y el catálogo con PPR.
- `pnpm db:check-rls` contra `DATABASE_URL`.
- Revisión manual con Playwright a 375 px y sin JS.

Al terminar cada fase:
- Lighthouse o Core Web Vitals de la home, el catálogo y la ficha, comparados con el baseline (LCP, INP, CLS y tamaño del JS de cliente).
- Las métricas de `next-bundle-optimizer`.
- Probar en el navegador los flujos completos: filtrar, abrir una ficha, enviar un lead y hacer el CRUD de un coche en el dashboard (comprobando que la ficha se invalida).

**Antes de empezar necesitaré de ti:** un `.env.local` con las claves (no está en la carpeta), un `DATABASE_URL` para el volcado del esquema y las migraciones, y el nombre del repo de GitHub.

---

## Seguimiento de tareas (lo actualiza el Orquestador)
- [x] T-00 Infraestructura del equipo de agentes (Fase 0)
- [x] T-00b Recrear Supabase desde el código (no había backup de BD); antes: restaurar backup de BD (`pg_restore`) y subir el backup de Storage; volcar el esquema a `supabase/migrations/0001_baseline.sql` (adelanta la primera parte de T-13)
- [x] T-01 Dependencias, scripts y herramientas (lint, vitest, typecheck)
- [x] T-01c Calculadora de ahorro en la portada (spec 001 AC-1; decisión del humano, 2026-11-25)
- [x] T-01b Lint en verde: 42 errores heredados (set-state-in-effect, no-explicit-any, purity), en encargos de ≤300 líneas (decisión del humano, 2026-11-25)
- [x] T-02 Cambios incompatibles de Next 16 (proxy.ts, PageProps, next.config, viewport)
- [x] T-02c Enlaces internos sin 404 (AC-33)
- [x] T-03 Tailwind 4
- [x] T-04 shadcn para React 19 + nuevos alias
- [x] T-05 core/ (supabase, auth, mail, env) y common/ (helpers, hooks unificados)
- [x] T-06 layouts/ (site, dashboard, auth)
- [x] T-07 pod car-catalog (filtros por componente, estado en URL)
- [x] T-08 pod car-detail
- [x] T-09 pods charger-list y charger-detail
- [x] T-10 pods home, renting
- [x] T-07d Filtro por estado (`condition`) en el catálogo (AC-34)
- [x] T-10e Portada: categoría Km0 y Ocasión filtradas por estado (AC-34) y ayudas sin cifras (AC-35)
- [x] T-11 pods sell-car, contact, chatbot, sign-in
- [x] T-12 pods del dashboard (vehicles, chargers, features, overview)
- [x] T-13 Migración baseline + RLS + índices + db:check-rls
- [x] T-14 Consultas sin N+1 y filtrado solo en servidor
- [x] T-15 Mutaciones del dashboard con Server Actions + updateTag (+ bug deleteCar)
- [x] T-16 Dashboard con estadísticas reales
- [x] T-17 Auth solo Supabase, redirects validados
- [x] T-18 Cache Components en rutas públicas
- [x] T-19 Catálogo + fichas cacheadas
  - [x] T-19a Fichas de coche y cargador: `generateStaticParams`, sin `instant = false`, 404 real
  - [x] T-19b Catálogo visible sin JS con consulta cacheada por filtros
- [x] T-20 Reducir islas de cliente + bundle optimizer
  - [x] T-20a Medición (`docs/BUNDLE.md`), islas de la portada y `common/`, Toaster solo donde se usa
  - [x] T-20b Navbar y menú móvil sin framer-motion
  - [x] T-20c Chatbot cargado bajo demanda
  - [x] T-20d Ficha de coche (galería sin framer-motion, mapa e islas)
  - [x] T-20e Catálogo (islas de filtros)
- [x] T-21 Formularios React 19 (useActionState, sin JS)
  - [x] T-21a Contacto
  - [x] T-21b Vender tu coche
- [x] T-22 ViewTransition, motion, Modern Web Guidance, imágenes
  - [x] T-22a Movimiento global: spinners y skeletons, reduced motion, scrollbar, «Saltar al contenido», fundido de la ficha
  - [x] T-22b Portada: testimonios, carrusel sin JS y sin salto, imágenes
  - [x] T-22c Navbar y footer: CLS al hacer scroll, teclado del menú, enlaces sociales, indicador de navegación
  - [x] T-22d Catálogo
    - [x] T-22d1 Accesibilidad de los filtros (agrupación, etiquetas, anuncios, 44 px)
    - [x] T-22d2 Una sola tarjeta por vista, sin salto lista/cuadrícula ni CLS con respuestas lentas
  - [x] T-22e Ficha, chatbot y páginas de contenido: restos de accesibilidad
    - [x] T-22e1 Ficha de coche: teclado de la galería, botones de ampliar y plazos, encabezados, pestaña nueva, contraste
    - [x] T-22e2 Chatbot: foco, objetivos de 44 px, título y cierre del diálogo
    - [x] T-22e3 Portada, renting, contacto y cargadores: encabezados, `data-scroll-behavior`, potencia en formato español
  - [x] T-22g Ficha de coche con datos reales (decisión del humano, 23-12-2026)
    - [x] T-22g1 Una sola TAE orientativa y cuotas coherentes
    - [x] T-22g2 Formulario «Solicitar información» y botones que funcionan
    - [x] T-22g3 Datos técnicos en la base de datos y en la ficha
    - [x] T-22g4 Datos técnicos en el formulario de vehículos del dashboard
    - [x] T-22g5 Dashboard: vaciar datos eléctricos, editar características, decimales con coma, menú móvil cerrado
  - [x] T-22f Controles de 44 px en `ui/` y restos del dashboard
    - [x] T-22f1 `ui/`: controles de 44 px, borde de campos visible, quitar `carousel`/`embla`; dashboard
    - [x] T-22f2 Fallos de red: páginas de error en español y formularios que no pierden lo escrito
    - [x] T-22f3 Tarjetas y ficha: nota de la cuota, textos del distintivo, visor, `<article>`
    - [x] T-22f4 Páginas públicas: menú móvil, catálogo, portada, skeletons y ficha a 320 px
    - [x] T-22f5 Limpieza de `ui/` y dashboard: componentes sin uso, foco al cerrar diálogos, menú móvil abierto
- [x] T-23 SEO (JSON-LD real, sitemap, robots, OG)
- [ ] Tarea correo: nuevo proveedor o biblioteca de correo (hoy no se envía ningún email) — **antes de Chatbot-2 y T-24** (humano, 23-12-2026)
- [x] Tarea chatbot (AC-38)
  - [x] Chatbot-1 Flujos: renting, soporte, catálogo, «Atrás», respuestas frecuentes
  - [x] Chatbot-2 Conversación: doble envío y borrador al cerrar, formato de los mensajes
- [ ] T-24 IA: asistente con RAG sobre los coches, conectado al chat (core/ai, /api/chat seguro, reindexado)
  - [x] T-24a Servidor: `core/ai`, `/api/chat` seguro, stock y búsqueda semántica como contexto
  - [x] T-24b Chat: respuestas en streaming dentro de «Tengo una pregunta»
  - [ ] T-24c Índice: reindexado al cambiar coches y características, y carga inicial (necesita token de Hugging Face)
- [ ] T-25 Seguridad (escapado emails, honeypot, límites, console.log, env)
- [ ] T-26 Playwright e2e + README


> **Nota (2026-11-25):** el proyecto Supabase original (`Lebauto`, pausado el 11-08-2025) ya no se puede restaurar desde el dashboard. Hay que crear un proyecto nuevo y restaurar en él el backup de la base de datos y el de Storage (`~/Documents/mwqlcfaptwgoylhdngmb.storage.zip`, 14 ficheros). El host de imágenes de `next.config.ts` cambiará: se leerá de `NEXT_PUBLIC_SUPABASE_URL` (T-02).
>
> **Git:** el trabajo va en la rama `refactor/next16` de https://github.com/jonanoguerales/lebauto (repo **público**), que parte de `master`. Se integra en `master` con un PR al terminar cada fase.
