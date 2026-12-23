# Registro del equipo de agentes

Una entrada por tarea `T-NN` (formato en `CLAUDE.md`).

## T-00 · Infraestructura del equipo de agentes
- Hecha por el Orquestador (sin bucle Develop ⇄ Testing): CLAUDE.md, agentes, skills, Context7, spec 001.

## T-00b · Recrear la base de datos de Supabase
- Spec: specs/002-base-de-datos.md (AC-1 … AC-9)
- Vuelta 1 · Develop: migraciones 0001-0003 (esquema, pgvector, RLS catálogo público + admin, bucket), check-rls (57/57), seed idempotente (12 coches, 22 características, 6 cargadores), upload-storage, make-admin, 40 tests · Testing: PASS
- Pendiente del humano: `SUPABASE_SECRET_KEY` + `pnpm db:upload-storage` (AC-7); decidir cobertura de filtros del seed (AC-6)
- Nota: Context7 no estaba disponible para los subagentes en esta sesión (MCP de `.mcp.json` sin aprobar)
- Cierre (2026-11-25): fotos subidas (AC-7 ✔), admin dado de alta, cobertura del seed aceptada por el humano (AC-6 ✔).

## T-01 · Dependencias, scripts y herramientas
- Spec: docs/REFACTOR_PLAN.md (T-01, AC-1 … AC-8); comportamiento a conservar: specs/001-lebauto.md
- Vuelta 1 · Develop: Next 16.4.6, React 19.3.1, TS 5.9, Zod 4, recharts 3, lucide 1.x, Supabase al día; fuera 15 dependencias muertas (+embla-carousel); `<ViewTransition>` de React en lugar de next-view-transitions; scripts lint/typecheck/test/test:e2e + Playwright mínimo; Zod 4 en validations (+7 tests); SVG de marcas en SocialIcons; cliente HF perezoso para que el build no falle · Testing: FAIL (D-24/D-26: transición sin prefers-reduced-motion; D-26: guías MWG sin listar)
- Vuelta 2 · Develop: regla reduced-motion para ::view-transition-* en global.css y guías MWG listadas · Testing: PASS
- Decisión del humano: los 42 errores de lint heredados pasan a T-01b; se mantienen los SVG de redes sociales
- Pendiente: menú móvil pierde el foco al navegar (T-22); fijar dependencias secundarias con `^`; `console.time` en getHFEmbedding (al mover a core/ai)
- Commit: 29b6bd8

## T-01b.1 · Lint en verde (1/3): `any` y purity
- Spec: brief del Orquestador (AC-1 … AC-6); comportamiento a conservar: specs/001-lebauto.md
- Vuelta 1 · Develop: 19 `no-explicit-any` fuera (CarRow/CarRowWithRelations, PageProps en páginas, catch con instanceof Error, toast tipado), sidebar con useState; destapados 2 bugs de tipos (filtros URL como string, null→undefined en mapper); +3 tests de mappers; lint 42→22 · Testing: PASS
- Pendiente: `/api/chat` devuelve error.message al cliente (T-11); fetchFilteredCars sin mapper (T-07); CarRow desde tipos `Database` (T-05/T-13)
- Commit: 3482aa4

## T-01b.2 · Lint en verde (2/3): set-state-in-effect en hooks, home, header, chatbot
- Spec: brief del Orquestador (AC-1 … AC-6); comportamiento a conservar: specs/001-lebauto.md
- Vuelta 1 · Develop: useSyncExternalStore (useMediaQuery, carousel), cálculo en render (SavingsCalculator + calculateSavings con tests), «ajustar estado durante el render» (Nvbar, ChatBotPopupWrapper, SellCarForm), LocationsSection a Server Component, setState solo asíncrono en secciones de la home; MWG: form-factor-adaptation, carousel; lint 22→11 · Testing: PASS (CLS medido 0, sin errores de hidratación)
- Pendiente: SavingsCalculator no se usa (decidir); cargas de la home a Server Component con 'use cache' (pods/Fase 4); skeletons de CarSkeleton 20–90 px más bajos que el contenido (D-22, pods)
- Commit: 3b88b78

## T-01b.3 · Lint en verde (3/3): set-state-in-effect en ficha, catálogo y dashboard
- Spec: brief del Orquestador (AC-1 … AC-7); comportamiento a conservar: specs/001-lebauto.md
- Vuelta 1 · Develop: cuota en render (calculateMonthlyPayment + tests), CarGallery con estado en handlers y prevImages, selectAllModelsState derivado, loader diferido sin setter síncrono, key en ChargerFormDialog (chargerFormDefaults + tests) y Date.now en el submit, ImageManagerDialog con prevOpen/prevVehicle; `pnpm lint` 0 errores · Testing: PASS
- Decisión del Orquestador: los tests nuevos no cuentan en el tope de ~300 líneas (296 sin tests)
- Pendiente: D-35 en CarGallery/CarFilters/CatalogClient/ChargerFormDialog (pods T-07/T-08/T-12); diálogos del dashboard sin probar en navegador (e2e con admin, D-34); miniaturas invisibles sin JS (T-08)
- Commit: f32410f

## T-01b · Lint en verde — cerrada: `pnpm lint` 0 errores (42 → 0) en 3 encargos

## T-01c · Calculadora de ahorro en la portada
- Spec: specs/001-lebauto.md (AC-1: la portada muestra la calculadora de ahorro); decisión del humano: tras la sección de vehículos eléctricos
- Vuelta 1 · Develop: SavingsCalculator en `/` (sigue ○, HTML con cifras por defecto), sliders con aria-labelledby/aria-valuetext y área táctil de 44 px, SavingsNumberField con parseo seguro (sin NaN) y error con aria-invalid/aria-describedby, formatCurrency/formatPrice es-ES con tests; MWG: slider, forms · Testing: PASS
- Decisión del Orquestador: diff de ~360 líneas sin tests aceptado (una sola unidad: reescritura de un componente)
- Pendiente: el modo oscuro no existe aún (Tailwind 3 purga `.dark`), revisar contraste dark en T-03; thumb invisible sin JS e indicador de pestaña activa (T-04); región aria-live global para errores (T-04); zoom bloqueado en layout (T-02)
- Commit: cc7d307

## T-02a · Next 16: proxy, PageProps, viewport, reactCompiler y typedRoutes
- Spec: docs/REFACTOR_PLAN.md (T-02, AC-1 … AC-8); comportamiento a conservar: specs/001-lebauto.md
- Vuelta 1 · Develop: middleware → `src/proxy.ts` (matcher `/dashboard/:path*`, `/sign-in`), PageProps en cargadores/[slug] y sign-in (+formMessage con tests), sin `--turbopack`, `reactCompiler` y `typedRoutes` (as Route solo en enlaces a páginas inexistentes), `export const viewport` sin bloqueo de zoom, validación del redirect de forgotPassword · Testing: FAIL (D-15: `/\t/evil.com` salta el filtro)
- Vuelta 2 · Develop: `toSafeInternalPath` con `new URL` y comprobación de origen + tests · Testing: FAIL (D-15: `/..//evil.com` normaliza a `//evil.com`)
- Vuelta 3 · Develop: rechazo de segmentos `.`/`..` (también `%2e`) y revalidación del valor devuelto · Testing: PASS (fuzz de 2,47 M entradas sin salidas del host)
- Pendiente: decisión del humano sobre enlaces a páginas inexistentes (footer, `/renting/oferta/{id}`, `/vehiculos/{id}`); cookies del proxy en redirecciones, `redirect_to` de /auth/callback y D-13 en el layout del dashboard (T-17); `<main>` anidados en la ficha (T-08)
- Commit: 8405c3c

## T-02b · Next 16: activar cacheComponents
- Spec: docs/REFACTOR_PLAN.md (T-02, AC-1 … AC-8); comportamiento a conservar: specs/001-lebauto.md
- Vuelta 1 · Develop: `cacheComponents: true`; `revalidate` → `'use cache'` + `cacheLife('minutes')` (listado y fichas de cargadores, ficha de coche); año del footer cacheado (`cacheLife('days')`); `instant = false` en fichas `[slug]` (usePathname del Navbar) y `/sign-in` (error visible sin JS); VehicleFormDialog en `<Suspense>` · Testing: PASS (comparado con d5ff1a7 con y sin JS; sin «Transition was skipped»)
- Pendiente (Fase 4): quitar los `instant = false`; `cacheTag` e invalidación (D-36); cliente de Supabase de servidor anónimo en lugar de `createBrowserClient` (D-11); decidir `partialPrefetching`; `null` cacheado 1 min si Supabase falla; catálogo y fichas sin contenido sin JS (ya pasaba); conflicto `<Suspense>` en streaming + `<ViewTransition>`; e2e: filtrar elementos visibles (páginas anteriores ocultas en el DOM)
- Commit: baee2b8

## T-02c · Enlaces internos sin 404
- Spec: specs/001-lebauto.md (AC-33 nuevo, AC-30)
- Vuelta 1 · Develop: Footer (Tasación → /gestion-de-venta, Financiación y Garantía → /contacto, fuera FAQ y legales, rejilla a 3 columnas), simulador de financiación → /contacto («Pregúntanos»), «Me interesa» del renting → /contacto, vehículos recientes → /dashboard/vehiculos; sin `as Route` en literales · Testing: PASS
- Observaciones: cuando haya páginas de financiación/garantía, enlazarlas o cambiar el texto; redirecciones de actions.ts a /sign-up, /forgot-password y /protected/reset-password (inalcanzables) → T-17; enlaces sociales con `href="#"` y sin 44 px (D-23) → T-03 o tarea de contenido; RecentVehicles enlazará a cada coche cuando exista la edición por id.
- Commit: 71e7e83

## T-03 · Tailwind 4
- Spec: specs/001-lebauto.md (conservar AC-30, AC-31 y breakpoints propios)
- Vuelta 1 · Develop: codemod `@tailwindcss/upgrade`; configuración en `src/styles/global.css` (`@theme`, `@custom-variant` dark/max500/short, `@utility container`, tokens shadcn en oklch con `@theme inline`); `@tailwindcss/postcss`; `tw-animate-css`; fuera `tailwind.config.ts`, autoprefixer y tailwind-scrollbar (`custom-scrollbar` rehecha con `scrollbar-color`); capa `tailwind-v3-compat.css` (borde, cursor, `space-*`); animaciones propias solo con `prefers-reduced-motion: no-preference`; `flex-wrap` en los botones de `/contacto` (desbordaban 2 px a 375). (El primer Develop se cortó dos veces por la suspensión del Mac; un segundo Develop terminó la misma entrega.) · Testing: PASS (paridad verificada compilando la v3: tokens ≤0,87/255 por canal, breakpoints, container, `space-*`)
- Observaciones: spinners (`Loader2`) y skeletons no se animan, igual que en la v3 (`animate-spin/pulse: initial`) → reactivarlos con motion-safe en T-04/T-22; tw-animate-css sin reduced motion → T-04/T-22; contraste del scrollbar 1,5:1 → T-22; `--bg-primary`, `animate-fade-in` y `bg-grid-white` no existen (de antes); CarGallery 342, gestion-de-venta 309 y CatalogClient 306 líneas → dividir en T-07/T-08/T-10; retirar `tailwind-v3-compat.css` cuando los `space-*` pasen a gap; `hover:` de la v4 solo con `(hover:hover)`.
- Commit: 59d1783

## T-04a · shadcn y `cn` a `src/common` con alias nuevos
- Spec: specs/001-lebauto.md (sin cambio de comportamiento)
- Vuelta 1 · Develop: `git mv` de los 26 componentes a `src/common/components/ui/`, `cn` a `src/common/helpers/cn.ts`, 80 ficheros con imports actualizados, alias nuevos en `components.json` (dry-run de shadcn correcto) · Testing: PASS
- Observaciones: en T-04b unificar `src/hooks/useMobile.tsx`/`useToast.ts` con `@/common/hooks` antes de `shadcn add sidebar`; comentario de ruta erróneo en `PaginationControls.tsx` (T-05+); test pequeño de `cn` opcional.
- Commit: c81893b

## T-04b · Componentes shadcn regenerados para React 19
- Spec: specs/001-lebauto.md (conservar formularios, diálogos, avisos, AC-30, AC-31)
- Vuelta 1 · Develop: 25 componentes desde `shadcn@4.23.1` (`style: new-york` → new-york-v4, porque `default` no tiene versión v4; se vuelven a poner las clases visuales del estilo anterior), sin `forwardRef` y con `data-slot`; se conservan `thumbProps` y los 44 px del slider, `useSyncExternalStore` en carousel y el inicializador en sidebar; `toast` (ya no existe en el registro) → `sonner` con los mismos 51 mensajes, tipos y momentos; un solo `useIsMobile` en `src/common/hooks/use-mobile.ts`; `radix-ui@1.8.1` y `sonner@2.0.8` en lugar de los 15 `@radix-ui/react-*`; `global.css` sin cambios · Testing: PASS (D-26 de sonner aceptado de forma provisional, porque ya pasaba antes; anotado en T-21/T-22 del plan)
- Observaciones: dashboard sin revisar visualmente (no hay sesión) → T-12/T-15; Sheet y Sidebar sin el estilo anterior (no se usan) → revisar si T-06 los usa; sonner suma unos 45 KB a todas las páginas → T-20; en móvil el aviso sale abajo, no arriba; `use-mobile.ts` importa `@/hooks/useMediaQuery` y su `"use client"` sobra → T-05; futuros `shadcn add` querrán meter variables `--sidebar-*` en HSL en `global.css`: revisar el diff.
- Commit: 1bd1b86

## T-05a · core/ (supabase, auth, env)
- Spec: specs/001-lebauto.md (AC-23, AC-29; sin cambio de comportamiento)
- Vuelta 1 · Develop: `src/lib/supabase/*` → `src/core/supabase/{server,browser,proxy}.ts` (`server-only`), `core/auth/get-user.ts` (`cache` + `auth.getUser()`, según supabase-best-practices §4), `core/env.public.ts` y `core/env.ts` (Zod 4, validación perezosa, `requireServerEnv` solo donde se usa la clave), sin `process.env` fuera de `core/env*`; se quita un `console.log` con el email del usuario · Testing: PASS (ninguna clave de servidor en `.next/static`; build y páginas en verde con las claves opcionales vacías)
- Observaciones: `signInAction` mantiene su propio cliente con cookies persistentes → decidir en el pod sign-in/T-17; `actions.ts` (692 líneas) → T-05b y T-11; `/api/chat` devuelve `error.message` (D-16) → T-24; `AuthButton` lee el usuario en un efecto → T-17; el token de Hugging Face de `.env.local` ha caducado (lo renueva el humano).
- Commit: e27a035

## T-05b · core/mail con un único transporter
- Spec: specs/001-lebauto.md (AC-15, AC-16, AC-19, AC-20)
- Vuelta 1 · Develop: `core/mail` (`server-only`) con un transporter perezoso que se crea una sola vez (`requireServerEnv`), `sendMail` y `sendCompanyMail`; las 9 plantillas en `core/mail/templates/` como funciones puras con el HTML idéntico; `actions.ts` pasa de 692 a 380 líneas; con las variables de correo vacías, las 5 acciones fallan dentro del `try` con su mensaje genérico de siempre · Testing: PASS (HTML comparado byte a byte, destinatarios, asuntos y orden iguales)
- Observaciones: snapshots de las plantillas antes de T-25; datos de usuario sin escapar y `userData.email` de los leads del chatbot sin validar → T-25; «© 2025» fijo en la confirmación de contacto (decisión de contenido); plantillas a sus pods en T-11 si se prefiere.
- Commit: 0f349d4

## T-05c · common/helpers y common/components
- Spec: specs/001-lebauto.md (sin cambio de comportamiento)
- Vuelta 1 · Develop: `slug` y `format-price` a `common/helpers`; `SubmitButton`, `FormMessage`, `Pagination` (antes `PaginationControls`) y `ContactButtons` a `common/components`; 18 ficheros con imports cambiados; `encodedRedirect`, `safeInternalPath` y `formMessage` se quedan para el pod sign-in · Testing: FAIL (D-03/D-32: `ContactButtons` importa del chatbot y no tiene usos; no es compartido)
- Vuelta 2 · Develop: `ContactButtons` vuelve a `src/components/` sin cambios (su destino se decide en T-11); el Orquestador lo quita de `common/` en el plan · Testing: PASS
- Observaciones: `Pagination` sin usos → usarlo en T-14 o borrarlo; `safeInternalPath` puede subir a `core/auth` en T-17; JSX comentado de `ContactButtons` en `(site)/page.tsx:60` → T-11.
- Commit: 2d567fd

## T-05d · Hooks unificados en common/hooks
- Spec: specs/001-lebauto.md (AC-4 y vista del catálogo)
- Vuelta 1 · Develop: `useMediaQuery` a `common/hooks` (sin `"use client"`, igual que `use-mobile`); los 3 hooks de debounce pasan a `useDebouncedRange` (genérico, con la lógica pura separada y 500 ms), y lo de dominio va a `carFilterRanges.ts` junto a `CarFilters`; `useResponsiveView` se apoya en `useMediaQuery` y se queda en `src/hooks/` (depende de `useViewStore`) · Testing: PASS (los 6 casos de rango idénticos en texto, corrección, URL y orden; sin salto en escritorio)
- Observaciones: el retardo del hook sin test con timers (falta jsdom/`@testing-library/react`) → con los e2e del catálogo; salto de lista a cuadrícula al hidratar en móvil (de antes) y `CarFilters` de 634 líneas → T-07.
- Commit: 36e5b49

## T-06 · layouts/ (site, dashboard, auth)
- Spec: specs/001-lebauto.md (AC-29, AC-30, AC-31)
- Vuelta 1 · Develop: `layouts/site` (Navbar con la errata `Nvbar` corregida, menú curvo, Footer, SocialIcons), `layouts/dashboard` (Sidebar, DashboardHeader, AuthButton) y `layouts/auth`, cada uno con su barrel; los `layout.tsx` de grupo quedan finos; un solo `<main>` por ruta (se quita el del layout raíz; 5 páginas y `not-found` con un cambio de etiqueta); `<header>` y `aria-label` en los dos `nav`; `global.css` solo en el raíz; `GlobalChatButton` se queda en `src/components` hasta T-11 · Testing: PASS (8 capturas idénticas píxel a píxel, CSS igual, tabla de rutas igual)
- Observaciones: skip link → Fase 5; el menú curvo (framer-motion) sin reduced motion → Fase 5; `/sign-in` sin navbar ni footer, con la altura calculada para el footer y el título en inglés («Sign in», D-25) → T-17/Fase 5; `GlobalChatButton` al barrel de `pods/chatbot` → T-11.
- Commit: fd5009e

## T-07a · Estructura del pod car-catalog
- Spec: specs/001-lebauto.md (AC-3 a AC-8; sin cambio de comportamiento)
- Vuelta 1 · Develop: `src/pods/car-catalog/` con api (`server-only`, cliente de servidor), api-model, vm, mappers (+test), `parseCatalogSearchParams` (+test), container, component, store, hooks, components y barrel; página fina y `LoadingContent` borrado; `CarCardGrid` sube a `common/components` porque también la usa la portada (de cliente); `ViewToggle` muerto, borrado; tipos del catálogo fuera de `definitions.ts` · Testing: PASS (`fetchFilteredCars` equivalente cláusula a cláusula, mapper con todos los campos que usan filtros, orden y tarjetas, resultados idénticos a HEAD en el navegador)
- Observaciones: unas 35 líneas duplicadas entre `fetchCatalogCars` y `fetchCars`, y la consulta filtrada del servidor no sirve de nada porque el store la sobrescribe → T-14/T-07c; `CarCardGrid` tiene dominio pero está en `common/` de forma temporal → revisar en T-10; `CarCardSkeleton` sigue en `features/car` → T-08; «SUV da 0» se debe a los datos de semilla (no hay ningún SUV), no al código; el skeleton no aparece al filtrar en cliente (AC-8, viene de antes) → T-07c/T-14.
- Commit: e5273cc

## T-07b · CarFilters partido en un componente por filtro
- Spec: specs/001-lebauto.md (AC-4, AC-5, AC-7, AC-8; sin cambio de comportamiento)
- Vuelta 1 · Develop: `CarFilters` pasa de 634 a 81 líneas y solo compone; cada filtro lee el store y tiene su estado en `filters/`; reinicios con contadores (`resets`) y `useResettableState` en `common/hooks`; lógica pura en `car-catalog.{filters,url,sort}.ts` y `motor-filter.options.ts` (con tests); `ActiveFilters` presentacional; `CatalogClient` pasa de 305 a 215 y `MotorFilter` de 327 a 246 · Testing: PASS (URL, orden de carga, orden de la lista y quitar filtros equivalentes a HEAD; comparación de 29 pasos en el navegador idéntica)
- Observaciones: el bug de `??` en potencia y cilindrada (`car.power ?? 0 >= min` deja pasar todo) → T-14, con test, o T-07c si toca `applyFilters`; accesibilidad heredada (X sin `aria-label`/`type`, `Label` sin asociar, falta `fieldset`/`legend`, `alt` de la etiqueta medioambiental, falta `aria-expanded`, `h3` antes que `h1`) → Fase 5; los rangos no se rellenan desde la URL y el aside y el panel móvil tienen estados separados → T-07c; e2e de AC-4 y AC-7 → cuando se monte Playwright.
- Commit: 5e387d6

## T-07c · Estado de filtros y orden en la URL
- Spec: specs/001-lebauto.md (AC-3, AC-4, AC-5, AC-7, AC-8)
- Vuelta 1 · Develop: la URL es la única fuente de verdad (`useCatalogFilters` sobre `useSearchParams`, escritura con `history.replaceState` + `buildCatalogHref`, `?sort=`); listado calculado en render con `filterCars` + `sortCars`; borrados `useFilterStore`, `useResettableState`, `LoadingCars` y `getInitialFilterEntries`; `useDraftState` en `common/hooks` para los rangos; corregido el bug de `??` en potencia y cilindrada (con test); los rangos se rellenan desde la URL; aside y panel móvil comparten estado; las URL compartidas aplican todas sus claves; 0 peticiones RSC por cambio de filtro (antes 1) · Testing: FAIL (D-32: `initialCars`/`filters` sin usar y `fetchFilteredCars` lanzada y descartada en cada petición)
- Vuelta 2 · Develop: `CarCatalogProps` queda en `{ allCars }`; el container solo hace `await searchParams` y `fetchCatalogCars()`; borrados `fetchFilteredCars`, `car-catalog.search-params.ts` (+test) y `CatalogUrlFilters` · Testing: PASS (`filterCars` sin diferencias con HEAD en 20.000 casos salvo la corrección de `??`; HTML del servidor filtrado; tabla de rutas igual)
- Observaciones: AC-7 sin «limpiar filtros» en el estado vacío (de antes), valor por defecto de precio máximo incoherente, N+1 en `fetchCatalogCars` → anotados en T-14 del plan.
- Commit: f1a4346

## T-08a · Estructura del pod car-detail
- Spec: specs/001-lebauto.md (AC-9, AC-10)
- Vuelta 1 · Develop: `src/pods/car-detail/` con api (`getCarBySlug` con `server-only`, `"use cache"` + `cacheLife("minutes")`), api-model, vm, mappers (+test), `metadata.ts` puro (+test), `finance.ts` (antes `calculateMonthlyPayment`), container, component, components y barrel; página fina con `generateMetadata` sobre la misma función; cliente nuevo `core/supabase/public.ts` (anónimo, sin cookies, apto para `'use cache'`), que sustituye al cliente de navegador usado en el servidor (D-11); `CarCardSkeleton` sube a `common/components` y `CarCardSkeletonList` va al catálogo; `fetchCarDetailsBySlug` sale de `supabase.ts`. Corrección decidida por el Orquestador: «Visítanos y pruébalo» muestra los datos reales del concesionario y el mapa usa sus coordenadas (antes `mapCarFromDB` descartaba esas columnas) · Testing: PASS (mismas consultas, VM con los 28 campos que se usan, tabla de rutas igual)
- Observaciones: un slug inexistente responde HTTP 200 (`notFound()` dentro de `Suspense`, ya pasaba antes) → Fase 4; `CarLocationInfo` con `onClick` en vez de enlaces (D-20) y `layout="fill"` obsoleto en `SellCarBanner` (D-29) → Fase 5; `toLocaleString()` sin locale en la metadata; unificar `CarRow` con las columnas del concesionario → T-14; `'use client'` sobrante en `CarCardSkeleton`.
- Commit: 7cc672a

## T-08b · CarGallery partida
- Spec: specs/001-lebauto.md (AC-9; sin cambio de comportamiento)
- Vuelta 1 · Develop: `CarGallery` pasa de 342 a 36 líneas (isla) y compone `CarGalleryMain`, `CarGalleryThumbnails`, `CarGalleryLightbox` y `CarGallerySkeleton` (sin `'use client'`); el estado va en `useCarGallery` (`car-detail.hooks.ts`); la lógica pura en `car-detail.gallery.ts` (18 tests) · Testing: PASS (JSX, `next/image`, motion y efectos equivalentes línea a línea; navegador idéntico a HEAD en 37 pasos)
- Observaciones: 11 problemas de accesibilidad heredados de la galería (Enter no abre el visor, foco al cerrar, doble cerrar, controles anidados, etc.) → anotados en la Fase 5 del plan; indentación irregular del JSX movido; `wrapIndex` sin protección para `total <= 0`.
- Commit: 3729a6e

## T-09 · Pods charger-list y charger-detail
- Spec: specs/001-lebauto.md (AC-11, AC-12)
- Vuelta 1 · Develop: `src/pods/charger-list` y `src/pods/charger-detail` con api (`"use cache"` + `cacheLife("minutes")`, `core/supabase/public`), api-model, vm, mappers (+test), `metadata.ts` puro (+test), containers, components y barrels; páginas finas; `ChargerCard` y `ChargerCardSkeleton` a `common/components`; la portada usa `mapChargerToCardData` (pasará al pod home en T-10); errata `ElectricShargersSection` → `ElectricChargersSection`; `'use client'` quitado de dos componentes sin interactividad; `fetchChargerDetailsBySlug` sale de `supabase.ts`; `<a>` interno → `<Link>`. El Orquestador acepta unas 320 líneas escritas a mano · Testing: PASS (mismas consultas, VM completos, tabla de rutas igual: `/cargadores` ○ 1m 1h, ficha ◐ 1d 1w; capturas idénticas a HEAD)
- Observaciones: el slug inexistente responde 200 → Fase 4; kW sin formato español, `{x && …}` pintaría «0» y falta la OG del listado → Fase 5; `ChargerCategory` duplicado entre `common` y el pod (aceptable); los informes de Develop deben decir qué guías de Modern Web Guidance consultó.
- Commit: ac7b124

## T-10a · Pod renting
- Spec: specs/001-lebauto.md (AC-13)
- Vuelta 1 · Develop: `src/pods/renting/` con component (Server Component), vm, `renting.data.ts` (ofertas, servicios, pasos y FAQ tipados) con test de integridad, components y barrel; sin `api/` ni container porque no hay datos remotos; página fina; `'use client'` quitado de `RentingFaq` (la isla sigue siendo el Accordion de shadcn); `sizes` en las imágenes de las ofertas (D-29) · Testing: PASS (datos idénticos a HEAD, marcado igual salvo `sizes`, `/renting` ○ 1d 1w)
- Observaciones: la FAQ con `<details>` nativos, jerarquía de encabezados del hero y `bg-grid-white/[0.05]` sin efecto → Fase 5; afinar `sizes` en pantallas anchas → Fase 4; el enlace `?tipo=renting` del catálogo no está soportado (de antes).
- Commit: 1b8e334

## T-10b · Estructura del pod home
- Spec: specs/001-lebauto.md (AC-1, AC-2; sin cambio de comportamiento)
- Vuelta 1 · Develop: `src/pods/home/` con component (orden, comentarios y JSON-LD con el escape de `<` de la guía de Next), `home.data.ts` + `home.vm.ts` (hero, marcas, testimonios, ubicaciones, vender y JSON-LD), `home.savings.ts` y `home.mappers.ts` (con tests), 17 componentes y barrel; página fina; sin container hasta T-10c; inventario de secciones frente a AC-1 · Testing: PASS (datos y marcado idénticos a HEAD, props serializables hacia las islas, capturas con 0 píxeles distintos)
- Decisiones del humano (tras el inventario): añadir a la portada `CategoriesSection` y `SubsidiesSection` (AC-1 pide «categorías» y «ayudas»); borrar `WhyElectricSection`, `RentingInfoSection` y `SearchSection` → T-10d.
- Observaciones: el comentario de `scripts/seed/catalog-values.ts:8` apunta a rutas que ya no existen; quitar los `'use client'` que sobran (SellYourCar, RentingBanner y los dos AdvisorBanner) → T-20; accesibilidad de los carruseles y pausa de los testimonios → T-22.
- Commit: 1ae98b8

## T-10c · Datos de la portada en el servidor
- Spec: specs/001-lebauto.md (AC-1 [mejora: sin `useEffect`], AC-11)
- Vuelta 1 · Develop: `api/home.api.ts` (`getElectricVehicles(8)` y `getHomeChargers()` con `server-only`, `"use cache"` + `cacheLife("minutes")` y `createPublicClient`; mismas consultas que antes); mappers a VM (+tests); `home.container.tsx` con `Promise.all`; las dos secciones pasan a Server Components y comparten una isla `HomeCardsCarousel` que recibe las tarjetas ya renderizadas; fuera el `useEffect` de carga, los estados `loading`/`error`, `fetchElectricVehicles` y `ChargerCardSkeleton`; `carouselStore` pasa al pod; `id` del `h2` de cargadores y `aria-label` del carrusel · Testing: PASS (consultas iguales, HTML del servidor con 8 coches y 6 cargadores, 0 peticiones a Supabase desde el navegador (antes 10), `/` sigue ○, ahora 1m/1h; CLS igual o mejor que HEAD)
- Observaciones: el paso de carrusel a cuadrícula al hidratar en escritorio, decidirlo con CSS en vez de `useMediaQuery`; sin JS el carrusel no se desplaza en móvil (scroll-snap) → Fase 5; comentario desactualizado en `charger-list.api.ts`; `HomeChargerRow` duplica el api-model de `charger-list` → T-14; `role="region"` redundante.
- Commit: 743d529

## T-10d · Categorías y ayudas en la portada, secciones sin usar borradas
- Spec: specs/001-lebauto.md (AC-1, AC-33)
- Vuelta 1 · Develop: `CategoriesSection` después de `BrandGrid` y `SubsidiesSection` después de `SavingsCalculator`, las dos como Server Components con datos en `home.data.ts`/`vm` y test; categorías en rejilla (`<Link>` > `<article>` > `<h3>`, guía `card`) en lugar del Carousel de cliente, con imágenes a tamaño real, `alt=""` y sin `priority`; enlaces reales (Eléctricos → `?fuel=Eléctrico`, Ocasión → catálogo, Cargadores → `/cargadores`); se quitan Km0, Furgonetas y Caravanas porque no se pueden filtrar; ayudas con `aria-labelledby`, iconos `aria-hidden` y botón de 44 px; borradas `WhyElectricSection`, `RentingInfoSection` y `SearchSection` · Testing: PASS (enlaces y filtro comprobados, `/` sigue ○ 1m 1h, la isla se reduce)
- Decisiones del humano tras la entrega: recuperar Km0 (y que Ocasión filtre de verdad) con un filtro por estado en el catálogo → T-07d + T-10f; cambiar las cifras de ayudas por un texto prudente sin cifras → T-10e.
- Commit: d0923e7

## T-07d · Filtro por estado (`condition`) en el catálogo
- Spec: specs/001-lebauto.md (AC-34 nuevo, AC-4)
- Vuelta 1 · Develop (TDD): `condition` en `FiltersData`, `URL_PARAMS` (última clave antes de `sort`, así que las URL de antes no cambian), `LIST_KEYS`, `filterCars`, etiquetas, quitar filtros y contador; `ConditionFilter` («Estado», `fieldset`/`legend`) tras «Marca y modelo» en el aside y en el panel móvil; opciones KM0, Seminuevo y Ocasión («Reservado» y «Vendido» quedan fuera porque son disponibilidad); nota en T-14 para filtrar en el servidor · Testing: PASS (10 URL sin `condition` idénticas a HEAD de ida y vuelta; KM0 da 1, Ocasión 2 y las combinaciones son correctas)
- Observaciones: casillas de 16 px (heredado, D-23) → Fase 5; confirmar con el humano si los reservados y vendidos deben seguir en el listado.
- Commit: 9721672

## T-10e · Portada: Km0 y Ocasión filtradas por estado, ayudas sin cifras
- Spec: specs/001-lebauto.md (AC-34, AC-35 nuevos; AC-1, AC-33)
- Vuelta 1 · Develop: categorías Eléctricos, Km0 (`?condition=KM0`), Ocasión (`?condition=Ocasi%C3%B3n`) y Cargadores en rejilla de 1/2/4 columnas; borrados `furgoneta-img.png` y `caravana-img.png`; ayudas con texto general, sin importes, porcentajes ni programas con año, que remite a contacto; la tarjeta interior pasa de `<article>` a `<div>` porque Chromium dejaba sin nombre accesible el enlace que envuelve un `<article>` (fallo de T-10d); tests de AC-34 y AC-35 · Testing: PASS (href iguales a lo que lee el catálogo: Km0 da 1 y Ocasión 2; ayudas sin dígitos; `<div>` es la mejor opción frente a `aria-labelledby`)
- Observaciones: la frase «te guiará en todo el proceso de solicitud… el máximo beneficio posible» es una promesa comercial → que la revise el humano; e2e del flujo portada → catálogo → cuando haya `e2e/`.
- Commit: 9b3711b

## T-11a · Pod sell-car
- Spec: specs/001-lebauto.md (AC-15, AC-17, AC-20)
- Vuelta 1 · Develop: `src/pods/sell-car/` con `api/sell-car.actions.ts` (`submitSellCarForm`, `'use server'`, +test con el transporter simulado), `sell-car.schema.ts` (+test), data, vm, component, 7 componentes (SellCarForm con `git mv`) y barrel; `sendValuationEmail` sube a `core/mail/valuation.ts` (lo comparte el chatbot); `page.tsx` pasa de 309 a 44 líneas; salen de `lib/` `sellCarSchema`, `SellCarFormData` y `SellCarFormState` · Testing: PASS (acción y emails idénticos a HEAD, capturas y errores iguales, `/gestion-de-venta` sigue ○)
- Observaciones: errores de Zod en inglés (AC-17/D-25, ya pasaba antes) y `flatten()` obsoleto → requisito de T-21, anotado en el plan; e2e de AC-15/AC-17 → T-26.
- Commit: 8bc6982

## T-11b · Pod contact
- Spec: specs/001-lebauto.md (AC-14, AC-16, AC-17)
- Vuelta 1 · Develop: `src/pods/contact/` con `api/contact.actions.ts` (`submitContactForm` idéntica, +test con el transporter simulado), `contact.schema.ts` (+test movido desde `lib/validations.test.ts`), data (FAQ, datos de contacto, URL del mapa), vm, component, ContactForm (isla, `git mv`), ContactFaq (sin `'use client'`), ContactMap, Hero, Message, Visit y barrel; página fina; `features/contact` borrado; `lib/validations.ts` queda solo con `chargerSchema` (lo usa el dashboard) · Testing: PASS (acción y datos idénticos a HEAD, `<main>` igual, `/contacto` sigue ○)
- Observaciones: el formulario sin JS, `autocomplete` y `role="status"` → T-21; honeypot, límite y escapado del HTML del email → T-25; doble `h2` en la FAQ y acordeón con `<details>` → rediseño o Fase 5.
- Commit: 7277039

## T-11c · Pod sign-in
- Spec: specs/001-lebauto.md (AC-22, AC-23, AC-29)
- Vuelta 1 · Develop: `src/pods/sign-in/` con `api/sign-in.actions.ts` (`signInAction` idéntica, con su cliente de cookies persistentes; +test con `@supabase/ssr` simulado), container, component, `SignInForm` (Server Component), `sign-in.mappers.ts` (`toFormMessage`, +test) y barrel; `encodedRedirect` y `safeInternalPath` (+test) pasan a `core/auth` con `server-only`; `src/utils/utils.ts` borrado; `signOutAction` no se mueve (no se usa); las acciones desactivadas siguen en `actions.ts` hasta T-17. El Orquestador acepta `id`/`autocomplete`/`type="email"` en los inputs y el error con `role="alert"` (D-20, D-26, sin cambio visual) · Testing: PASS (acción idéntica, error sin JS y escapado, capturas idénticas a HEAD, `/sign-in` sigue ƒ)
- Observaciones: pendientes anotados en T-17 del plan (error en inglés, «Sign in», «Tú contraseña», contraste de `FormMessage`, `aria-*`, `signOutAction`).
- Commit: 11c2af4

## T-11d · Pod chatbot
- Spec: specs/001-lebauto.md (AC-19, AC-20)
- Vuelta 1 · Develop: `src/pods/chatbot/` con `api/chatbot.actions.ts` (las 4 acciones de leads, idénticas), vm, flow, store, 6 flujos en `flows/`, components (ChatBot, ChatBotPopupWrapper, GlobalChatButton) y barrel, todo movido con `git mv`; `SiteLayout` importa `GlobalChatButton` del barrel; `ContactButtons` (muerto) y sus comentarios en la portada, borrados; desaparecen `src/components/`, `src/features/chatbot/` y `src/lib/chat-flows/`; `actions.ts` queda solo con las acciones de auth desactivadas (T-17); 30 tests (acciones con el transporter simulado, lógica pura de los flujos y store) · Testing: PASS (acciones idénticas byte a byte, movimientos solo de imports, flujos idénticos a HEAD en el navegador)
- Observaciones (fallos ya existentes): el flujo de renting y «Sí, ¡gracias!» de soporte acaban en «error interno» (pasos `thankYouLeadGeneral`, `support_anotherQuestion_or_end`, `sellCar_thankYou` y `renting_thankYou` inexistentes, fijados en un test); `navigateTo` no navega al catálogo; «Atrás» duplica mensajes; `console.log` con datos personales → T-25; accesibilidad del popup (no es `<dialog>`, no gestiona el foco, sin Esc ni `aria-live`) → Fase 5.
- Commit: 070edac

## T-12a · Pod dashboard-overview
- Spec: specs/001-lebauto.md (AC-28 sigue como mejora de T-16)
- Vuelta 1 · Develop: `src/pods/dashboard-overview/` con container (síncrono; el Orquestador lo mantiene para T-16), component, vm, `data.ts` (datos de ejemplo, listos para cambiar la fuente en T-16), `format.ts` (`statusBadgeVariant`, `formatShareLabel`) con tests, test de datos, 4 componentes movidos y barrel; página fina; solo los dos gráficos de recharts son de cliente · Testing: PASS (datos y JSX idénticos a HEAD; HTML prerenderizado de `/dashboard` idéntico; `/dashboard` sigue ○). Tras el PASS, Develop corrigió un comentario desactualizado de `data.ts`.
- Observaciones: fechas, importes e icono en el VM → T-16; dashboard ○ en vez de dinámico → T-16/T-17 (anotados en PENDIENTES.md).
- Commit: 6da8b13

## T-12b · Pod dashboard-features
- Spec: specs/001-lebauto.md (AC-26)
- Vuelta 1 · Develop: `src/pods/dashboard-features/` con component (Server Component), vm (`Feature` sigue en `lib/definitions` porque lo usan los vehículos), `table.ts` (`filterAndSortFeatures`, `nextSort`, `normalizeFeatureName`, 7 tests), `api/` que reexporta `supabase.ts` (TODO T-15), `FeaturesManager` (isla con el CRUD y `DashboardHeader`), FeatureTable y FeatureFormDialog (`git mv`); `page.tsx` deja de ser `'use client'`; cabeceras ordenables con `<button>` en `<th scope="col">`, `aria-sort` y `aria-label` en los botones de icono (guía `sortable-table`, sin cambio visual) · Testing: PASS (CRUD línea a línea igual que HEAD, `Intl.Collator` ordena igual que `localeCompare`, la isla se reduce, `/dashboard/caracteristicas` sigue ○)
- Observaciones: carga en cliente, validación del diálogo y de la edición en línea, etiquetas de los inputs, `<caption>`/`status` → T-15 (en PENDIENTES.md).
- Commit: e0cf84d

## T-12c · Pod dashboard-chargers y ChargerFormDialog partido
- Spec: specs/001-lebauto.md (AC-25; el brief citaba AC-27 por error)
- Vuelta 1 · Develop: `src/pods/dashboard-chargers/` con el patrón de T-12b (página fina, `ChargersManager` como isla, `api/` que reexporta `supabase.ts`, `schema` que reexporta `chargerSchema` —se queda en `lib/validations.ts` hasta T-15 para no crear un ciclo con `supabase.ts`—, `table.ts`, `form.ts` con `toChargerSaveData`/`isStoredImage`/`addTag`); `ChargerFormDialog` pasa de 434 a 156 líneas con 5 secciones (Basic, Image, Pricing, Description, Details) que reciben `control` por props; `InputTags` se queda en el pod; tabla con cabeceras ordenables accesibles; 13 tests, uno de ellos de renderizado de las secciones · Testing: PASS (JSX de las secciones idéntico a HEAD comparado por Testing, lógica del diálogo y CRUD iguales, HTML prerenderizado y peso del JS iguales)
- Observaciones: anotadas en PENDIENTES.md (T-15: carga en servidor, accesibilidad del formulario, `chargerSchema`; búsqueda por clave de categoría; `ChargerFormValues` sin uso; `nextSort` duplicado).
- Commit: fb21efc

## T-12d · Pod dashboard-vehicles (estructura)
- Spec: specs/001-lebauto.md (AC-24)
- Vuelta 1 · Develop: `src/pods/dashboard-vehicles/` con el patrón de T-12b/c (página fina, `VehiclesManager` como isla, `api/` que reexporta, vm, `table.ts`/`list.ts`/`selection.ts` con tests); VehiclesTable pasa de 301 a 210 líneas; ImageManagerDialog y FeaturesManagerDialog con `git mv`; `VehicleFormDialog` solo movido (T-12e); `nextSort`/`sortByField` a `common/helpers/sort.ts` y `SortableHead` genérico a `common/components`, usados por los tres pods del dashboard; `aria-label` en el menú de acciones y los buscadores; `src/features/` desaparece · Testing: PASS (CRUD y actualizaciones de estado idénticas a HEAD, orden y aspecto de las tres tablas conservados, HTML prerenderizado igual)
- Observaciones: anotadas en PENDIENTES.md (carga en cliente, gestor de imágenes no accesible y sin «ordenar/principal» de AC-24, coche sin campos invisible, filtro duplicado).
- Commit: ab51ff0

## T-12e · VehicleFormDialog partido
- Spec: specs/001-lebauto.md (AC-24)
- Vuelta 1 · Develop: `VehicleFormDialog` pasa de 879 a 123 líneas en `components/vehicle-form/` con 6 secciones (Basic, Details, Technical, Electric, Pricing, Description) según el patrón de T-12c; `vehicleSchema` a `dashboard-vehicles.schema.ts` (literal) y valores por defecto/mapeos a `dashboard-vehicles.form.ts`; 12 tests (esquema, form y renderizado de las 27 etiquetas) · Testing: PASS (JSX reconstruido idéntico a HEAD, esquema y mapeos iguales campo a campo, HTML/RSC de `/dashboard/vehiculos` iguales salvo hashes, comprobado reconstruyendo HEAD)
- Observaciones: defectos heredados del formulario y su accesibilidad → T-15/Fase 5; duplicados entre formularios del dashboard → limpieza (en PENDIENTES.md). Con esto queda cerrada T-12 y la Fase 2.
- Commit: 73febd7

## T-13 · Migraciones, RLS e índices (cierre)
- Spec: specs/002-base-de-datos.md (AC-1, AC-4, AC-5); specs/001-lebauto.md (AC-5, AC-34)
- Vuelta 1 · Develop: auditoría de solo lectura de la base frente a T-13 y las skills de Supabase (sin deriva con 0001–0003; RLS en las 8 tablas; políticas con `(select is_admin())`; todas las FK indexadas); migración `0004_catalog_indexes_and_is_admin_grants.sql` con `cars_created_at_idx` (orden «más recientes»), `cars_condition_created_at_idx` (filtro por estado) y `revoke execute` de `is_admin()` a anon/public; `check-rls` comprueba que anon no puede ejecutarla (`isDenied`); validada en `begin … rollback` (idempotente, EXPLAIN usa los índices) · Testing: PASS (ninguna política que evalúe anon usa `is_admin()`; lecturas públicas intactas, comprobado en rollback)
- Aplicación (con permiso del humano): `pnpm db:migrate` aplicó la 0004; `pnpm db:check-rls` 57/57.
- Observaciones: `match_documentos` ejecutable por anon (chatbot) → T-24; CLI de Supabase para advisors; desempate por `id` al paginar → T-14 (en PENDIENTES.md).
- Commit: 7f8d9f5

## T-14a · Consultas sin N+1 en los pods públicos
- Spec: specs/001-lebauto.md (AC-1, AC-3, AC-9)
- Vuelta 1 · Develop: `fetchCatalogCars`, `getCarBySlug` y `getElectricVehicles` hacen una sola consulta con relaciones embebidas (`car_images(image_url)` ordenadas por `created_at`; `features(name)` muchos a muchos) y solo las columnas que usa cada mapper (`*_COLUMNS` + `overrideTypes`); el catálogo deja de pedir características; `CarRow` incluye las columnas del concesionario · Testing: PASS (VM de catálogo y portada idénticos a HEAD contra la base real; fichas idénticas salvo el orden del equipamiento; 37/4/9 → 1 petición)
- Decisiones del humano: el equipamiento irá agrupado por tipo con `features.position` (T-14c; hoy queda alfabético, porque el orden antiguo era el físico de la tabla y no se puede reproducir) y la paginación será de 12 coches, «más recientes» con desempate por `id` (T-14b). Añadidas a AC-6 y AC-9 de la spec.
- Commit: ce84542

## T-14b · Catálogo filtrado, ordenado y paginado en el servidor
- Spec: specs/001-lebauto.md (AC-3 a AC-8, AC-34)
- Vuelta 1 · Develop: plan de consulta puro (`car-catalog.query.ts`: `in` con escapado de PostgREST, `gte`/`lte`, nulos de potencia/cilindrada con `.or(... is.null)`, marca O modelo, orden `[elegido, created_at desc, id desc]`), `getCatalogPage` con `.range()` + `count: "exact"`, facetas cacheadas independientes de los filtros, `router.replace` en `startTransition` con `useOptimistic` y cambios agrupados, skeleton superpuesto a los 200 ms (AC-8), `Pagination` reescrito con enlaces reales (12 por página), «Limpiar filtros» en el estado vacío (AC-7), precio máximo único 0–1.000.000; fuera `filterCars`, `sortCars` y `allCars`. Unas 530 líneas añadidas (neto +90): el Orquestador lo acepta como una sola tarea cohesiva · Testing: FAIL (D-33/AC-4/D-16: decimales o valores fuera del rango de `smallint`/`integer` hacían fallar la consulta y vaciaban el catálogo)
- Vuelta 2 · Develop: `normalizeBound` (`ceil`/`floor` en columnas enteras, cláusula omitida o `in.()` fuera de rango, `price` acotado) con tests; Pagination sin `span aria-disabled` y página actual subrayada · Testing: PASS (376 comprobaciones de equivalencia con HEAD sin fallos; inyección y `page` probados; `in.()` válido con `count`)
- Observaciones: anotadas en PENDIENTES.md (catálogo sin JS, CLS con respuestas lentas, error de Supabase como «sin resultados», facetas sin `distinct`, e2e de la paginación con más de 12 coches).
- Commit: 12e0b0f

## T-14c · Equipamiento de la ficha ordenado por tipo (`features.position`)
- Spec: specs/001-lebauto.md (AC-9, decisión del humano); specs/002-base-de-datos.md (AC-1)
- Vuelta 1 · Develop: migración `0005_features_position.sql` (columna `position`, relleno por nombre con el orden del seed, el resto al final por nombre, trigger `features_set_position` para las altas nuevas, `not null`), seed con `position` (`buildFeatureRows`, `on conflict … do update`), la ficha ordena por `position, name`; tests de la migración, del seed y de la consulta · Testing: PASS (en rollback: reaplicable, las 12 fichas en el orden de antes de T-14a, el alta del admin desde el dashboard funciona, anon y no admin siguen bloqueados; confirmado que sin la 0005 la ficha daría 404)
- Aplicación (con permiso del humano): `pnpm db:migrate` aplicó la 0005; `db:check-rls` 57/57; la ficha responde 200 con el equipamiento agrupado por tipo.
- Con esto queda cerrada T-14.
- Commit: ae33449

## T-15a · `requireAdmin` y Server Actions de características
- Spec: specs/001-lebauto.md (AC-23, AC-26; D-12, D-13, D-16, D-36)
- Vuelta 1 · Develop: `core/auth/require-admin.ts` (`getUser()` + `rpc("is_admin")`, resultado tipado `unauthenticated`/`forbidden`, deniega si la RPC falla); `api/dashboard-features.actions.ts` (create/update/delete con `requireAdmin` → Zod → cliente de servidor → `{ ok, data | error }` genérico → `updateTag("features")`; el borrado detecta 0 filas de RLS); `core/cache/tags.ts` y `cacheTag("features")` en `getCarBySlug`; carga en el servidor (`getFeatures`, container `async` en `<Suspense>` con skeleton), sin `useEffect`; isla con `useOptimistic`; diálogo y edición en línea como `<form>` con error junto al campo; fuera `updateFeature`/`deleteFeature` de `supabase.ts`; `/dashboard/caracteristicas` pasa de ○ a ◐ · Testing: FAIL (D-26: a los campos de nombre les faltaban `required`, `maxlength` y `name` según la guía `forms`)
- Vuelta 2 · Develop: `name`, `required` y `maxLength` en los dos campos, obligatorio marcado; id temporal con `crypto.randomUUID()` y acciones desactivadas en filas pendientes; mensajes genéricos en español cuando Zod falla por algo que no es el nombre (+3 tests) · Testing: PASS (seguridad comprobada en rollback: anon sin `is_admin()`, 0 filas detectadas con RLS)
- Observaciones: en PENDIENTES.md (`<caption>`/`status`, CRUD con JS, duplicados, puerto 3000 de Playwright); comprobación de admin en el layout → T-17.
- Commit: 5343f52

## T-15b · Server Actions de cargadores y subida firmada
- Spec: specs/001-lebauto.md (AC-25; D-11, D-12, D-13, D-16, D-36)
- Vuelta 1 · Develop: carga en el servidor (container + `<Suspense>` + skeleton); acciones create/update/delete (`requireAdmin` → Zod → cliente de servidor → error genérico → `updateTag("chargers")`, borrado de la imagen sustituida o del cargador en Storage desde el servidor); `createChargerImageUploadAction` (URL firmada solo para admin, JPEG/PNG/WebP/AVIF ≤ 5 MB como el bucket, ruta generada en el servidor) y subida desde el cliente con `uploadToSignedUrl`; `cacheTag("chargers")` en lista, ficha y portada; `chargerSchema` al pod y `lib/validations.ts` borrado; funciones de cargadores fuera de `supabase.ts`; corrige que ningún cargador se pudiera editar (rutas relativas rechazadas por `z.url()`) y que quitar imagen o marca no se guardara. Unas 600 líneas: el Orquestador lo acepta como una sola tarea (partir la subida exigía código provisional) · Testing: FAIL (D-12/D-16: `decodeURIComponent` lanzaba `URIError` con `%E0` y la acción no devolvía el error genérico)
- Vuelta 2 · Develop: `parseChargerImageUrl` sin decodificar y con el formato exacto que genera la app; `image_url` solo `https?` o rutas internas; `isUploadForCharger` (cada cargador solo usa sus imágenes); botón «Eliminar imagen» de 44 px visible con foco y en táctil · Testing: PASS (37 URLs maliciosas rechazadas; vista previa correcta; 451 tests)
- Observaciones: en PENDIENTES.md (imágenes huérfanas, `temp-*` compartido, `createObjectURL`, URL canónica, imágenes de `/public`).
- Commit: 46d972a

## T-15c1a · Vehículos del dashboard: carga en el servidor y borrado
- Spec: specs/001-lebauto.md (AC-24; D-11, D-12, D-13, D-16, D-17, D-36)
- Develop propuso antes de escribir código dividir T-15c1 (no cabía en ~300 líneas); el Orquestador lo aprobó: T-15c1a (carga y borrado) y T-15c1b (alta y edición).
- Vuelta 1 · Develop: `getDashboardCars` en una consulta embebida (sin el N+1 de `fetchCars`) con container en `<Suspense>` y skeleton; `deleteCarAction` (`requireAdmin` → `z.uuid()` → lectura de imágenes → `delete().select()` → Storage solo con rutas `cars/<id>/<nombre>.<ext>` → `updateTag("cars")`), apoyado en el `on delete cascade` (desaparece el bug de `car_documents`); `cacheTag("cars")` en ficha, portada y facetas; borrado optimista; fuera `fetchCars`, `fetchCarById` y `deleteCar`; alta, edición y diálogos vía `legacy.ts`. 338 líneas (unas 75 mecánicas): aceptado · Testing: PASS (misma carga que HEAD contra la base real, salvo el orden invisible de las características; cascade 0/0/0 en rollback; 35 URLs maliciosas sin salir de `cars/<id>/`)
- Observaciones: en PENDIENTES.md (alta y edición → T-15c1b; extensión en mayúsculas y uuid en mayúsculas → T-15c2).
- Commit: 22f3d20

## T-15c1b · Vehículos del dashboard: alta y edición con Server Actions
- Spec: specs/001-lebauto.md (AC-24; D-11, D-12, D-13, D-16, D-20, D-21, D-25, D-26, D-36)
- Vuelta 1 · Develop: `createCarAction`/`updateCarAction` (`requireAdmin` → Zod compartido → solo columnas de `cars`, id y slug del servidor → documento del chatbot calculado en el servidor, si falla solo se registra → `updateTag("cars")`); `carDocuments.ts` pasa de `"use server"` a `server-only` (dejaba de ser una acción pública sin admin); `refreshCarAction` provisional para los diálogos de imágenes y características; esquema con los límites de los CHECK, año validado en ejecución, puertas/plazas 1–9 con «al menos 1», «Seminuevo»; diálogo montado con `key`, `useWatch`, `noValidate`, «Guardando...», apertura de la pestaña con el primer error; isla optimista; fuera `createCar`. 386 líneas (aceptado: lo añadido fuera del brief corrige el build y la accesibilidad) · Testing: FAIL (D-21/D-26: el foco no llegaba a los `Select` sin `field.ref`; D-25: `.int()` sin mensaje en español)
- Vuelta 2 · Develop: `ref`/`onBlur` en los 10 `SelectTrigger`, `flushSync` + `setFocus` y `shouldFocusError: false`; `.int("Debe ser un número entero")`; textos opcionales con `trim`, precio `min(0.01)`, `.catch` en `refreshCarAction` · Testing: PASS (columnas y slug equivalentes a HEAD, límites iguales a `pg_constraint`, `carDocuments` fuera del cliente, orden del embebido válido en escritura con PostgREST)
- Observaciones: en PENDIENTES.md (selects sin la opción 1, campo eléctrico oculto, documento con ids, e2e del foco).
- Commit: 5406f8b

## T-15c2a · Imágenes de un vehículo con Server Actions y subida firmada
- Spec: specs/001-lebauto.md (AC-24; D-11, D-12, D-13, D-16, D-20, D-26, D-36)
- Develop propuso antes de escribir código dividir T-15c2 (no cabía en ~300 líneas); el Orquestador lo aprobó: T-15c2a (imágenes) y T-15c2b (características).
- Vuelta 1 · Develop: `createCarImageUploadAction` (admin + Zod, ruta `cars/<id>/<uuid>.<ext>` con extensión del MIME) y subida con `uploadToSignedUrl`; `saveCarImagesAction` (solo acepta imágenes previas o subidas propias, inserta las nuevas al final con `created_at` del servidor, borra las quitadas y en Storage solo rutas propias, documento + `updateTag("cars")`); helpers en `action-helpers.ts`; `carImagePath` con los dos formatos e id en minúsculas; selección con `<button aria-pressed>`, borrado al guardar y no al pulsar; fuera `uploadImage`/`deleteImage`. 343 líneas (unas 45 movidas): aceptado · Testing: FAIL (D-12: se aceptaban URL no canónicas como `%2e%2e`, `:443` o host en mayúsculas; D-36: escrituras confirmadas sin `updateTag` si fallaba un paso posterior)
- Vuelta 2 · Develop: `new URL(url).href === url` en vehículos y, por decisión del Orquestador, también en cargadores (corrección de T-15b); `failAfterWrite` invalida la caché si ya se escribió algo; tests nuevos · Testing: PASS (sonda sin falsos positivos; las 24 URL guardadas en la base son canónicas)
- Observaciones: en PENDIENTES.md (ordenar o principal, huérfanas, `created_at` empatados de la semilla, no atomicidad, jerga en un aviso).
- Commit: c7ca619

## T-15c2b · Características de un vehículo con Server Actions
- Spec: specs/001-lebauto.md (AC-24; D-11, D-12, D-13, D-16, D-20, D-21, D-26, D-36)
- Vuelta 1 · Develop: `saveCarFeaturesAction` (admin + Zod, inserta nuevas y borra desmarcadas, documento + `updateTag("cars")`, `failAfterWrite` compartido) y `createCarFeatureAction` (`updateTag("features")`, duplicado → genérico); lista de características cargada en el container con `Promise.all`; diálogo con `fieldset`/`legend`, alta de característica como `<form noValidate>`, «Guardando...»; fuera `refreshCarAction`, `updateCar`, `fetchFeatures`, `createFeature`, `legacy.ts` y `src/utils/mappers.ts`; `supabase.ts` queda solo con `supabaseClient`. Unas 290 líneas · Testing: FAIL (D-03: regla del nombre de dominio en `common/helpers`; D-32: `patchVehicle` sin uso)
- Vuelta 2 · Develop: regla del nombre a `src/core/features/`; fuera `patchVehicle`; el error del nombre se pinta con `flushSync` antes de mover el foco · Testing: PASS
- Observaciones: en PENDIENTES.md (`supabase.ts` → T-15d, lista cargada una vez por visita, `slug.ts` en `common/`). Falso positivo descartado: las características nuevas sí reciben `position` (trigger de la 0005).
- Commit: b0dfa60

## T-15d · Retirar `src/app/supabase/supabase.ts`
- Spec: specs/001-lebauto.md (comportamiento del chat sin cambios; D-11)
- Vuelta 1 · Develop: `chatbot.ts` pasa del cliente de navegador a `createPublicClient()` (anónimo de servidor, sin cookies) con `server-only`; se borra `src/app/supabase/`. Comparación con solo lecturas: `count` de eléctricos 8 → 8, RPC `match_documentos` sin error (0 filas: `documentos` vacía) · Testing: PASS
- Con esto T-15 queda completa (T-15a, b, c1a, c1b, c2a, c2b, d).
- Commit: 3b42f4a

## T-16 · Dashboard con estadísticas reales
- Spec: specs/001-lebauto.md (AC-28 con la nota de la decisión del humano del 2026-12-13, AC-23, AC-33)
- Decisión del humano: sin datos de ventas, las tarjetas pasan a total, altas del mes, valor del inventario y precio medio; barras de altas por mes; reparto por carrocería y combustible.
- Vuelta 1 · Develop: api `server-only` (dos consultas en paralelo, agregados paginados con `range`, recientes con `limit(5)`), mapper puro con `Europe/Madrid`, VM con icono serializable, container async en `<Suspense>` con skeleton, islas de cliente solo en los gráficos (recharts 3.11) con tabla accesible como alternativa; sin migración ni `'use cache'` (datos con sesión). Unas 540 líneas en un único pod: aceptado · Testing: FAIL (D-20/D-26: `<g>` del Pie enfocable dentro de `aria-hidden`; D-22: skeleton de recientes ~84 px más bajo; D-23: enlace del estado vacío < 44 px y pegado al texto)
- Vuelta 2 · Develop: `rootTabIndex={-1}`, skeleton con la misma estructura, estado vacío en columna, paginación robusta con `count` null, alturas compartidas y dos tests más · Testing: PASS (alturas medidas en Chromium: iguales en escritorio)
- Commit: 0c3b59b

## T-17a · Auth: guarda de admin en el dashboard y retirada de flujos muertos
- Spec: specs/001-lebauto.md (AC-22, AC-23 con la nota de T-17 del 2026-12-13, AC-29)
- Decisión del humano: se borran sign-up, forgot-password y reset-password (cuentas de admin desde el panel de Supabase). T-17 se divide en T-17a (guarda, borrados, proxy) y T-17b (pod sign-in y `AuthButton`).
- Vuelta 1 · Develop: borradas las 3 páginas, `actions.ts`, `/auth/callback` (sin uso) y `safe-internal-path`; `DashboardGate` (`requireAdmin`: sin sesión → `/sign-in`, no admin → «Acceso denegado» con `signOut`) dentro de `<Suspense>` con skeleton del marco (rutas siguen ◐); `core/auth/sign-out.ts`; el proxy copia cookies y cabeceras anti-caché a sus redirecciones · Testing: FAIL (D-13: cambiar `children` en el layout no impide que las páginas se ejecuten; un no-admin recibía los datos del dashboard en el payload RSC, reproducido con Next 16.4.6)
- Vuelta 2 · Develop: `requireAdmin` con `cache()` de React y comprobación en los 4 containers del dashboard antes de cargar datos (excepción autorizada a un pod por tarea: una línea por pod + test); forzado temporal confirma 0 consultas para un no-admin · Testing: PASS (reproducción con el patrón nuevo: sin datos y una sola RPC por petición)
- Commit: 508a15c

## T-17b · Login y cierre de sesión
- Spec: specs/001-lebauto.md (AC-22, AC-23, AC-29)
- Vuelta 1 · Develop: `signInAction` con el cliente de servidor común y `useActionState` (Zod 4 con `z.flattenError`, 3 mensajes genéricos que no revelan si la cuenta existe, log sin email); `core/supabase/server.ts` respeta `maxAge` (persistente al guardar, `Max-Age=0` al borrar); formulario en español con `autocomplete`, `aria-*`, foco al error y funcionamiento sin JS; token `--destructive-text` (≥ 6,4:1); `AuthButton` Server Component con `<form action={signOut}>` y email desde `DashboardGate`; fuera `encoded-redirect.ts`; `/sign-in` pasa de ƒ a ○ (aceptado por el Orquestador) · Testing: FAIL (D-23: botones, campos y enlace de 40 px o menos; D-24: animación sin `motion-safe` y color fijo en «Volver a inicio»)
- Vuelta 2 · Develop: `h-11`/`min-h-11` en los cinco controles, `motion-safe:` y token en el enlace, `pendingText` por defecto en español · Testing: PASS
- Con esto T-17 queda completa (T-17a y T-17b).
- Commit: e28896b

## T-18 · Cache Components en las rutas públicas estáticas
- Spec: specs/001-lebauto.md (AC-27; sin romper AC-1, AC-11, AC-12)
- Vuelta 1 · Develop: auditoría de `/`, `/renting`, `/contacto`, `/gestion-de-venta`, `/cargadores` y `not-found` (todas ○, sin sesión ni carga de datos en cliente, 0 peticiones a Supabase por visita); invalidaciones completas; `cacheLife('hours')` en las 6 lecturas públicas cacheadas y `'minutes'` si fallan o el slug no existe (una llamada por ejecución, tests); `partialPrefetching: true` (estable, portada de 19 a 17 peticiones RSC) · Testing: PASS
- Commit: 5ed7b25

## T-19a · Fichas de coche y cargador prerenderizadas con 404 real
- Spec: specs/001-lebauto.md (AC-9, AC-10, AC-12, AC-27)
- Decisión del humano (T-19): el catálogo espera a los datos para verse sin JS (se hace en T-19b); spec, plan y skill `nextjs-rendering-strategy` actualizados y alineados con la etiqueta global por tabla.
- Vuelta 1 · Develop: `generateStaticParams` (cliente anónimo, marcador si la tabla está vacía o falla) y `ensureStatic = "navigation"` en las dos fichas: 12 coches y 6 cargadores ○ 1h/1d, slug nuevo renderizado en bloque, inexistente → HTTP 404; fuera `instant = false`, el `<Suspense>` y los skeletons; `maybeSingle()` sin `console.error` en el no-encontrado; perfil 1d/1w explicado (Footer `cacheLife("days")`) · Testing: PASS (observaciones a PENDIENTES: 404 en blanco sin JS por Next, sin indicador al navegar a slugs nuevos, e2e del 404)
- Commit: d943a2b

## T-19b · Catálogo visible sin JavaScript con consulta cacheada por filtros
- Spec: specs/001-lebauto.md (AC-3 a AC-8, AC-27, AC-34)
- Vuelta 1 · Develop: página sin `<Suspense>` con `instant = false` (patrón «blocking page» de Next 16.4): el listado, el contador y el estado vacío van en el HTML (sin `<template>` ni `$RC`), catálogo de ◐ a ƒ; `getCatalogPage` con cliente anónimo y `'use cache'` (`cacheTag('cars')`, `hours`/`minutes`) sobre filtros normalizados (`canonicalCatalogFilters`); fuera `CatalogPageSkeleton` y `CarFiltersSkeleton`, se mantiene el skeleton de recarga; segunda visita en 12–19 ms · Testing: PASS (contadores contrastados con SELECT, URLs raras sin romper; observaciones a PENDIENTES)
- Con esto T-19 queda completa (T-19a y T-19b).
- Commit: 2a38805

## T-20a · Medición del bundle, islas de la portada y Toaster solo donde se usa
- Spec: specs/001-lebauto.md (AC-1, AC-2, AC-15, AC-16, AC-19, AC-30; sin cambios de comportamiento)
- Vuelta 1 · Develop: línea base y resultado en `docs/BUNDLE.md` (analizador de Next 16.4 + transferencia real, repetible con `scripts/bundle-firstload.mjs`); fuera `'use client'` de 4 banners y `CarCardSkeleton`; testimonios en servidor con isla `TestimonialsCarousel`; `<Toaster />` fuera del layout raíz, en dashboard, contacto, venta y catálogo; portada −45,5 KiB descomprimidos (−12,6 KiB gzip), ficha/renting/cargadores/sign-in −36–40 KiB; tabla de rutas idéntica · Testing: PASS (cifras y método repetidos; cada `toast()` con su Toaster; observaciones de accesibilidad del carrusel heredadas a PENDIENTES)
- Commit: 23b7b28

## T-20b · Navbar y menú móvil sin framer-motion
- Spec: specs/001-lebauto.md (AC-30, AC-31)
- Vuelta 1 · Develop: Navbar Server Component con islas `NavbarShell`, `NavbarLink` y `MobileMenuDialog` (`<dialog>` modal); panel, curva SVG, escalonado y punto con transiciones CSS (`@starting-style`, `allow-discrete`, `overlay`) y fundido con reduced motion; `<a>` dentro de `<button>` corregido; framer-motion fuera de todas las rutas públicas salvo la ficha (−116,8 KiB descomprimidos, −39 KiB gzip); ~414 líneas nuevas por 448 borradas (exceso aceptado) · Testing: FAIL (AC-30/D-23: el doble toque en «Abrir menú» cerraba el menú durante la entrada)
- Vuelta 2 · Develop: `enteredRef` + `isOutsideClick` puro con tests; el clic fuera y «Cerrar menú» esperan a que acabe la entrada; `display`/`overlay` a 0s en `closing` · Testing: PASS (guarda del botón también para teclado → PENDIENTES)
- Commit: f60d70b

## T-20c · Chatbot cargado bajo demanda
- Spec: specs/001-lebauto.md (AC-19, AC-20)
- Vuelta 1 · Develop: `GlobalChatButton` como isla mínima con `next/dynamic` (`ssr: false`) y precarga por intención (`pointerenter`/`focus`/`pointerdown`); popup como `<dialog>` modal (Escape, foco, sin bloquear `body`), skeleton con la misma caja y aviso si falla el chunk; store conservado al reabrir; `pods/chatbot` en primera carga de 14,8 a 2,2 KiB comprimidos (≈ −10 KiB gzip por ruta pública); tabla de rutas idéntica · Testing: PASS (el popup ya era modal para ratón; ahora también para teclado y lector: mejora aceptada; observaciones de accesibilidad heredadas a PENDIENTES)
- Commit: 4a54b17

## T-20d · Ficha de coche: galería sin framer-motion e islas mínimas
- Spec: specs/001-lebauto.md (AC-9, AC-10, AC-32)
- Vuelta 1 · Develop: galería con estado puro (`SlideState`) y capas con transiciones CSS bajo `motion-safe`; visor de Radix a `<dialog>` modal nativo; skeleton sin estado de React; de 9 islas quedan 2 (`CarGallery`, `CarFinancingSimulator`); «Llamar»/«Cómo llegar» como enlaces; framer-motion desinstalado; ficha −164,6/−76,7 KiB (−55 KiB gzip reales); tabla de rutas idéntica · Testing: FAIL (D-26/AC-9: sin alternativa de cierre animado en Firefox/Safari; D-23: «Llamar» y «Cómo llegar» < 44 px)
- Vuelta 2 · Develop: `waitForTransitions` movido a `common/helpers` (decisión del Orquestador) con `canTransitionDisplay`, `supportsTopLayerExit` y `closeTopLayer`; `open:not-data-closing:`; enlaces `min-h-11` · Testing: PASS (menú móvil sin cambios frente a HEAD; observaciones a PENDIENTES)
- Commit: f7572b0

## T-20e · Catálogo con islas mínimas, sin zustand ni sonner
- Spec: specs/001-lebauto.md (AC-3 a AC-8, AC-27, AC-34)
- Vuelta 1 · Develop: `CarCatalog` Server Component (cabecera, contador, tarjetas de las dos vistas, vacío, paginación); islas `CatalogShell`, `FiltersDialog` (`<dialog>` modal), `CatalogToolbar`, `CatalogResults` y `RangeFilter` (sustituye a Price/Year/Km); fuera zustand (vista con `useSyncExternalStore` + `resolveCatalogView`), `CatalogClient`, `CarList` y el toast (error junto al campo con `aria-invalid`/`aria-describedby` y región viva); JS −55,1/−18,5 KiB (−14,8 KiB gzip reales), HTML +7,9 KiB gzip (neto −6,9); tabla de rutas idéntica, contadores iguales a HEAD · Testing: FAIL (D-24: error de rango con `text-destructive`, 3,8:1)
- Vuelta 2 · Develop: `text-destructive-text` (6,4:1); la región viva se vacía al eliminar filtros o quitar una etiqueta · Testing: PASS (texto viejo en la región si la URL cambia desde fuera → PENDIENTES)
- Con esto T-20 queda completa (T-20a a T-20e).
- Commit: 9aeac39

## T-21a · Formulario de contacto con useActionState y sin JS
- Spec: specs/001-lebauto.md (AC-16, AC-17, AC-18)
- Decisión del Orquestador: el resultado se muestra como mensaje persistente en la página y se quita el toast.
- Vuelta 1 · Develop: `<form action>` + `useActionState`; action `(prevState, formData)` con Zod 4 (`z.flattenError`, `.trim()`, límites `max`) y estado serializable (`status`, `message`, `fieldErrors`, `values`); los inválidos no llegan a `core/mail`; errores en español junto a cada campo con `aria-invalid`/`aria-describedby`, `autocomplete`, foco al primer error (también sin JS) y región `role="status"`; doble envío evitado; fuera react-hook-form, zodResolver y sonner de `/contacto` (−55,5 KiB gzip); `/contacto` sigue ○ · Testing: FAIL (D-32: tipo `ContactFormData` sin uso)
- Vuelta 2 · Develop: tipo borrado · Testing: PASS (teléfono por caracteres y redacción de errores → PENDIENTES)
- Commit: 33f2e53

## T-21b · Formulario «Vender tu coche» sin JS y con errores accesibles
- Spec: specs/001-lebauto.md (AC-15, AC-17, AC-18)
- Vuelta 1 · Develop: mismo patrón que contacto (vm sin imports, mapper, action `(prevState, formData)` que devuelve antes del `try` con inválidos, `z.flattenError`); esquema en español con un solo criterio (año 1950 – actual + 1, km entero que admite «120.000», combustible `z.enum`); año como campo numérico y combustible como `<select>` nativo (`key` para conservar el valor al reiniciar); `fieldset`/`legend`; resultado persistente en `role="status"` y fuera toast/Toaster; −25,2 KiB gzip; `/gestion-de-venta` sigue ○ · Testing: PASS (año y mensaje de éxito a decisión del humano; teléfono por caracteres → PENDIENTES)
- Con esto T-21 queda completa (T-21a y T-21b).
- Commit: 2fa02c2

## T-22a · Movimiento global: animaciones de carga, reduced motion, scrollbar, saltar al contenido
- Spec: specs/001-lebauto.md (AC-31, AC-32) · directrices D-20, D-22, D-23, D-24, D-26, D-29
- Vuelta 1 · Develop: `animate-spin`/`pulse`/`ping` propios (pulse solo sin preferencia, spin a 6 s con reduce según MWG `spinner`); regla global sin capa que reduce tw-animate-css a fundido de 100 ms con reduce sin anular la animación (Radix sigue recibiendo `animationend`); pulgar del scrollbar 1,47:1 → 4,83:1; enlace «Saltar al contenido» de 44 px en los layouts público y dashboard con `<main id="contenido" tabindex="-1">`; fuera el fundido de la ficha (LCP = FCP, antes ~170 ms después); tabla de rutas idéntica · Testing: PASS
- Commit: a8b4520

## T-22b · Portada: carruseles sin JS y sin salto, testimonios accesibles e imágenes
- Spec: specs/001-lebauto.md (AC-1, AC-31, AC-32) · directrices D-22, D-23, D-24, D-26, D-29, D-37
- Vuelta 1 · Develop: isla `ScrollCarousel` (scroll nativo + scroll-snap; flechas, puntos y `role="status"` como mejora progresiva) para coches, cargadores y centros; cuadrícula de escritorio decidida por CSS (sin salto al hidratar); fuera Embla de `/` y el store zustand de la portada; testimonios con pausa visible, parados con reduced motion, ratón o foco, puntos de 44 px con `aria-current` y anuncio solo en cambios del usuario; avatares con `next/image`; hero con `getImageProps` (PNG 772 KiB → WebP 8 KiB a 375 px); −7 KiB gzip de JS en `/`. Tamaño ~440 líneas aceptado por el Orquestador (los tres carruseles se sustituyen a la vez) · Testing: PASS (observaciones a PENDIENTES)
- Commit: 6c52316

## T-22c · Navbar y footer: CLS al hacer scroll, menú móvil con teclado y sin JS, indicador de navegación
- Spec: specs/001-lebauto.md (AC-30, AC-31) · directrices D-20, D-22, D-23, D-24, D-26, D-29
- Vuelta 1 · Develop: hueco del logo siempre reservado y enlaces con `ml-auto` (CLS al hacer scroll 0,012 → 0); «Cerrar menú» cierra siempre con teclado y la guarda del doble toque queda solo para puntero (`canCloseFromButton`); el menú abre y cierra sin JS con Invoker Commands (`command`/`commandfor`); foco de vuelta a «Abrir menú» tras navegar; indicador `useLinkStatus` con retardo de 200 ms y estático con reduce; logo sin preload; WhatsApp avisa de la pestaña nueva; footer con `h2` y objetivos de 44 px (iconos sociales con `href="#"` por decisión del humano); +0,5 KiB gzip · Testing: PASS
- Commit: f44a329

## T-22d1 · Accesibilidad de los filtros del catálogo
- Spec: specs/001-lebauto.md (AC-4, AC-7, AC-34) · directrices D-20, D-21, D-23, D-26
- Vuelta 1 · Develop: piezas comunes `FilterCheckbox`/`FilterCheckboxGroup`/`FilterSelectRange` (−59 líneas netas); 20 `fieldset`/`legend`; casillas dentro de su `label` en filas de 44 px; selects con etiqueta; marcas con `aria-expanded`/`aria-controls`; h1 primero en el DOM y encabezados sin saltos; etiquetas activas como botón «Quitar filtro: X» de 44 px; error de rango con anuncio derivado del estado (se vacía si la URL cambia desde fuera), `useId()` y hueco reservado (desplazamiento 56 px → 0); objetivos < 44 px de 62/71 a 0/80; mismo filtrado · Testing: PASS
- Commit: dd38c3f

## T-22d2 · Catálogo: una sola tarjeta por vista, sin saltos y visible sin JS
- Spec: specs/001-lebauto.md (AC-6, AC-7, AC-8) · directrices D-22, D-26, D-29, D-37
- Vuelta 1 · Develop: `CatalogCarCard` única de servidor que cambia de forma con container queries (HTML 389 → 330 KiB); vista inicial resuelta con CSS (sin salto lista/cuadrícula al hidratar, también sin JS); listado y paginación con `key` por vista y búsqueda (CLS al ordenar 0,43 → 0); skeleton también en los enlaces del listado (`catalogLinkTarget`); «Ver resultados (cargando…)»; fuera el fundido que dejaba el listado a opacidad 0 sin JS (LCP móvil con red lenta 3088 → 1648 ms). Al quitar el fundido apareció un CLS de 0,042 al hidratar por el acordeón: el Orquestador amplió el alcance y se arregló con una regla que no anima el acordeón antes de medir su altura, más `motion-safe` en sus transiciones · Testing: PASS
- Con esto T-22d queda completa.
- Commit: 7a468d3

## T-22e1 · Ficha de coche: teclado de la galería, táctil, encabezados y contraste
- Spec: specs/001-lebauto.md (AC-9, AC-10, AC-31, AC-32) · directrices D-20, D-22, D-23, D-24, D-26, D-28, D-29, D-32
- Vuelta 1 · Develop: flechas solo con el foco en la imagen (`galleryKeyAction` pura con tests, sin modificadores); «Expandir imagen» siempre visible sin hover; visor con título `h1`, foco inicial en la imagen, foco de vuelta a «Expandir imagen» y anuncio propio; la capa saliente se retira con reduced motion; miniaturas con un solo nombre; «Cómo llegar» avisa de la pestaña nueva; plazos de financiación con grupo, `aria-pressed`, unidad y cuota anunciada solo si la cambia el usuario; encabezados sin saltos y landmarks nativos; contraste corregido (mínimo anterior 2,22:1); kilómetros en `es-ES`, también en la descripción SEO; mismas dos islas y tabla de rutas · Testing: FAIL (D-26/AC-9: el foco no se ve en la miniatura activa)
- Vuelta 2 · Develop: anillo de foco interior de dos tonos (`PHOTO_FOCUS_RING`) distinto del activo; ampliado por el Orquestador, `m-0!` en el visor, que se abría 32 px más abajo y cortaba el contador (heredado) · Testing: PASS (entrada del visor sin animar, heredada → PENDIENTES)
- Hallazgos para el humano: formulario y botones de contacto de la ficha sin acción, datos técnicos inventados y TAE contradictoria → PENDIENTES
- Commit: 568109a

## T-22e2 · Chatbot: foco, anuncios, objetivos de 44 px y cierre del diálogo
- Spec: specs/001-lebauto.md (AC-19, AC-20, AC-31) · directrices D-20 a D-24, D-26, D-28, D-35, D-37
- Vuelta 1 · Develop: `ChatMessages` y `ChatAnswerBar` extraídos de `ChatBot`; foco inicial en la primera opción o el campo y foco que pasa al paso nuevo tras responder, Atrás, procesar y compactar (`useLayoutEffect` en vez de `setTimeout`; antes caía a `body`); conversación en `role="log"` con «Lebi:»/«Tú:»; error en `role="alert"` asociado al campo, nombres de campo por paso y `autocomplete`; título `h1`; controles de 44 px; `closedby="any"` con alternativa; contraste de opciones 3,57 → 5,13:1; skeleton con el alto real; −0,3 KiB de primera carga. ~385 líneas de código (exceso aceptado: JSX extraído por D-35) · Testing: PASS (86 combinaciones de validación iguales a HEAD; la caída de la página si falla la red y el doble envío al reabrir son heredados → PENDIENTES)
- Commit: 1cc4ee5

## T-22e3 · Páginas de contenido: encabezados en orden, FAQ sin JS y potencia en español
- Spec: specs/001-lebauto.md (AC-1, AC-11 a AC-14, AC-31) · directrices D-03, D-20, D-22, D-23, D-24, D-26, D-28, D-32, D-37
- Vuelta 1 · Develop: un `h1` y sin saltos en portada, renting, contacto, venta, cargadores y ficha de cargador (en `/cargadores`, `h2` oculto nuevo «Cargadores disponibles»); FAQ de contacto y renting con `<details name>` en `FaqAccordion` común (se leen sin JS; las preguntas dejan de ser `h3` según la guía `accordion`); `data-scroll-behavior="smooth"` (al cambiar de página ya no se anima el scroll); `formatMeasure` («7,4 kW») y ceros que ya no se pintan; no pedidos y aceptados: «1 años» → «1 año» y `scroll-smooth` inútil fuera de `/gestion-de-venta`; JS −6,0 kB gzip en `/renting` y −5,5 en `/contacto` · Testing: PASS (capturas idénticas a HEAD salvo la coma decimal)
- Con esto T-22e queda completa (T-22e1 a T-22e3).
- Commit: 078ee7e

## T-22g1 · Ficha de coche: una sola TAE orientativa y cuotas coherentes
- Spec: specs/001-lebauto.md (AC-9, mejora T-22g) · directrices D-03, D-04, D-14, D-26, D-28, D-32
- Vuelta 1 · Develop: `common/helpers/financing.ts` (TAE 9,5 %, plazos y cuota desde la TAE) como único origen; tarjeta y simulador dan el mismo euro en los 12 coches; textos «Cuota orientativa: no es una oferta vinculante»; seed y migración 0006 (solo los 12 coches de demo que conserven la cuota antigua) · Testing: PASS
- La migración 0006 no está aplicada (pendiente de permiso del humano → PENDIENTES)
- Commit: f631158

## T-22g2 · Ficha de coche: formulario «Solicitar información» y botones que funcionan
- Spec: specs/001-lebauto.md (AC-9 mejora T-22g, AC-16, AC-17, AC-18) · directrices D-03, D-12, D-15, D-20, D-21, D-23, D-26, D-28
- Vuelta 1 · Develop: Server Action propia del pod (solo viaja el slug; el coche se lee en el servidor), plantilla `car-lead` y `escapeHtml` en `core/mail`, motivo en un `<select>` al que llevan por ancla «Email», «Reservar cita» y «QUIERO ESTA FINANCIACIÓN», «Llamar» con `tel:`; funciona sin JavaScript · Testing: PASS (POST manipulados, cabeceras del correo, reinicio tras el éxito con acción simulada)
- Envío real de correo sin probar. Fallo de red al enviar (heredado, también en `/contacto`) → PENDIENTES
- Commit: 280b663

## T-22g3 · Ficha de coche: datos técnicos reales en la base de datos
- Spec: specs/001-lebauto.md (AC-9 mejora T-22g) · directrices D-04, D-10, D-14, D-17, D-20, D-23, D-26, D-28, D-35
- Orquestador: datos publicados de los 10 modelos (fabricantes, EPA y bases especializadas), con discrepancias anotadas en PENDIENTES
- Vuelta 1 · Develop: migración 0007 (11 columnas opcionales con CHECK y datos de los 12 coches), mismos valores en el seed con sus fuentes; `car-detail.specs.ts` como único origen de los dos bloques; lo que falta no se muestra; fuera los rellenos de concesionario y mapa · Testing: PASS
- 0007 aplicada; RLS 57/57, build y cuatro fichas comprobadas con la base de datos real
- Commit: 297d7e1

## T-22g4 · Dashboard: datos técnicos editables y cuota calculada
- Spec: specs/001-lebauto.md (AC-9 mejora T-22g) · directrices D-04, D-12, D-13, D-20, D-21, D-26, D-28, D-31
- Vuelta 1 · Develop: sección «Medidas, prestaciones y consumo» (vacío → null, 0 real conservado, coma o punto, unidad según combustible); cuota calculada en el servidor y mostrada en vivo con `<output>`; precio máximo 999.999.999 €; restos de T-22g3 · Testing: FAIL (D-31: 11 mutaciones de la correspondencia de columnas sin detectar)
- Vuelta 2 · Develop: tests con las 11 columnas y valores distintos en todo el recorrido; ampliado por el Orquestador, los campos eléctricos ocultos ya no bloquean «Guardar» sin avisar (heredado) · Testing: PASS
- Con esto T-22g queda completa (T-22g1 a T-22g4). Sin probar: guardado real con sesión de administrador
- Commit: e27761d

## T-22f1 · Controles de 44 px de serie y campos con borde visible
- Spec: specs/001-lebauto.md (AC-31, dashboard) · directrices D-20, D-21, D-22, D-23, D-24, D-26, D-28, D-37
- Vuelta 1 · Develop: botones, campos, selects, pestañas, menús y cabeceras de `ui/` a 44 px (casilla y cerrar aviso con área ampliada); `--input` separado de `--border` (1,26 → 3,64 en claro, 1,32 → 4,28 en oscuro) y `--ring` más oscuro; `FormControl` sin ids rotos; precios de vehículos con coma o punto; skeletons y cabeceras del dashboard ajustados a 375 px; fuera `embla-carousel-react` y `ui/carousel.tsx` · Testing: PASS (pruebas de impacto a ±21 px, sin solapes; CLS igual)
- Fallos heredados encontrados por Testing: no se pueden editar características; cerrar un aviso cierra el diálogo → PENDIENTES
- Commit: 20d36c2

## T-22g5 · Dashboard: características editables, datos eléctricos, decimales y menú móvil
- Spec: specs/001-lebauto.md (AC-9 mejora T-22g, AC-23 a AC-26) · directrices D-03, D-12, D-20, D-21, D-26, D-31
- Vuelta 1 · Develop: botones con `key` propia en `FeatureTable` (el lápiz ya no envía el formulario) y foco que va y vuelve; un coche no enchufable guarda sin datos eléctricos; `DecimalInput` y `parseDecimalInput` comunes; menú móvil cerrado con `visibility: hidden`; `InputTags` asociado a su etiqueta y error · Testing: PASS con build real y React Compiler (doble clic en el lápiz → PENDIENTES)
- Con esto T-22g queda completa (T-22g1 a T-22g5)
- Commit: 6261c3b

## T-22f2 · Fallos de red y de servidor: avisos en español y nada de lo escrito se pierde
- Spec: specs/001-lebauto.md (AC-18 mejora T-22f2, AC-19, AC-20, AC-26) · directrices D-03, D-16, D-20, D-21, D-25, D-26, D-28, D-33
- Vuelta 1 · Develop: `useFormAction` (envuelve la Server Action solo en el navegador, sin romper el envío sin JS) y `FormStatus` comunes en ficha, contacto, venta y login; chatbot que vuelve a la pregunta con lo escrito; `error.tsx` por grupo y `global-error.tsx`; «Cerrar aviso» no cierra el diálogo; dobles clics de `FeatureTable` · Testing: FAIL (D-33: si el servidor responde que no ha podido enviar, el chatbot da las gracias)
- Vuelta 2 · Develop: `ensureLeadSent` en los 5 puntos de envío, mensaje propio para fallo y para datos incompletos, «Atrás» vacía el campo; test de servidor de `useFormAction` · Testing: PASS (50 combinaciones de flujo, respuesta y ancho)
- Commit: 010d956

## T-22f3 · Tarjetas y ficha: nota de la cuota, distintivo, visor y formato de precios
- Spec: specs/001-lebauto.md (AC-1, AC-6, AC-9, AC-13) · directrices D-20 a D-24, D-26, D-28, D-29
- Vuelta 1 · Develop: `FinancingNote` (una por listado), `EnvironmentalBadge` con `alt` concreto y sin peticiones rotas, `formatEuros` con espacio de no separación, `<article>` en las tarjetas, `LinkPendingHint` común en tarjetas y menú, pestañas solo si hay contenido, visor que anima la entrada y deja la galería en la foto vista · Testing: PASS
- Decidido por el Orquestador: cuatro cifras sin punto («1250 €»), como el resto de la web
- Commit: 59c62f1

## T-22f4 · Páginas públicas: menú móvil, catálogo, portada, skeletons y ficha a 320 px
- Spec: specs/001-lebauto.md (AC-1, AC-6 a AC-9, AC-31, AC-32) · directrices D-20 a D-24, D-26, D-28, D-29
- Vuelta 1 · Develop: menú de escritorio desde `lg`, título `h1`, barra de «cargando», enlaces en el pie sin JS; paginación fuera del skeleton, reserva negrita de la fuente (CLS 0,0156 → 0,0002), `aria-busy` y contraste forzado; un solo banner; cuadrícula de portada como lista; ficha sin scroll a 320 px; y recuperación del catálogo sin red interceptando la navegación · Testing: FAIL (D-33, D-21, D-22: la recuperación deja el listado bloqueado tras un enlace `#` o si se hace otra cosa mientras comprueba el servidor)
- Decisión del Orquestador: retirar la intercepción (dependía de interioridades de Next) y aceptar la página de error del navegador
- Vuelta 2 · Develop: `CatalogResults` reinicia su espera al cambiar de búsqueda o de vista y al salir de la página; foco conservado al paginar · Testing: PASS
- Commit: 1d05b4a

## T-22f5 · Dashboard y `ui/`: foco de los diálogos, menú móvil, contraste y limpieza
- Spec: specs/001-lebauto.md (AC-36 nuevo, AC-20 a AC-31) · directrices D-20 a D-26, D-28, D-31
- Vuelta 1 · Develop: menú móvil modal con `inert` y Escape, `useReturnFocus` común en `Dialog`/`AlertDialog`, foco en `InputTags`, `--destructive` a 5,89:1, cinco `ui/` sin uso borrados, `/gestion-de-venta` sin scroll a 320 px · Testing: FAIL (D-33/AC-36: en WebKit con ratón el foco vuelve a `<main>` y no al botón; D-31: `currentOpener` sin tests)
- Vuelta 2 · Develop: `currentOpener` corregido y con tests, `aria-disabled` al guardar, «Eliminar» de confirmación en rojo · Testing: PASS (WebKit real con ratón nativo)
- Commit: ce63ed2

## T-23 · SEO: metadatos, JSON-LD, sitemap y robots
- Spec: specs/001-lebauto.md (AC-37 nuevo, AC-10) · directrices D-01 a D-03, D-11, D-17, D-25 a D-29, D-31, D-36
- Vuelta 1 · Develop: `core/seo` (dirección única, metadatos y organización), canónicas del catálogo, `noindex`, `sitemap.ts` (24 URL) y `robots.ts`, JSON-LD de portada, venta, coches y cargadores. Antes de Testing, el Orquestador añadió: sedes en `core/business/locations.ts` (fuera teléfonos y direcciones inventados de pie, navbar, contacto y venta) e imagen social de 45 KB · Testing: PASS
- Commit: 9288b08

## Chatbot-1 · Flujos sin callejones, búsqueda en el catálogo y «Atrás»
- Spec: specs/001-lebauto.md (AC-38 nuevo, AC-19, AC-20) · directrices D-03, D-16, D-20, D-21, D-31 a D-33, D-35
- Vuelta 1 · Develop: test que recorre todos los pasos, renting y llamadas (email opcional), catálogo con filtros válidos, historial como única fuente de «Atrás», preguntas frecuentes con tildes, garantía y horarios desde `core/business` · Testing: FAIL (D-33: catálogo equivocado con dos opciones seguidas, navegación perdida al cerrar, filtros contrarios a lo escrito; D-31: tests que no comprobaban su nombre)
- Vuelta 2 · Develop: navegación desde la función que espera la respuesta, reglas de precio y negación, mensaje con los filtros aplicados · Testing: FAIL (D-33: rangos de kilómetros leídos como precio)
- Vuelta 3 · Develop: rangos con otra unidad descartados, preguntas frecuentes recuperadas · Testing: PASS
- Tamaño: unas 790 líneas de producción añadidas y 479 borradas (por encima del límite; se aceptó como una entrega)
- Commit: e1ccd6c

## Chatbot-2 · Conversación: cerrar y reabrir, borrador y formato de los mensajes
- Spec: specs/001-lebauto.md (AC-38, AC-19, AC-20) · directrices D-20 a D-22, D-25, D-26, D-28, D-31 a D-33, D-35
- Vuelta 1 · Develop: «enviando» y borrador en el store, bloqueo de doble envío, `chatbot.markup.ts` y `ChatText` (negrita, cursiva y listas sin HTML), errores repetidos anunciados, avisos en español · Testing: PASS
- Commit: 85c0893

## T-24a · Asistente con IA: servidor
- Spec: specs/001-lebauto.md (AC-21, puntos de servidor) · directrices D-01 a D-03, D-11, D-12, D-16, D-17, D-28, D-31 a D-33, D-36
- Vuelta 1 · Develop: `core/ai` (OpenRouter en streaming, embeddings, lector SSE, tiempos), `core/rate-limit`, contexto con el stock cacheado por la etiqueta `cars` y búsqueda semántica opcional, `/api/chat` con Zod, origen y errores genéricos; modelo gratuito nuevo (el anterior ya no existe) · Testing: PASS (25 escenarios con proveedores falsos y 7 llamadas reales correctas)
- Tamaño: 602 líneas nuevas sin tests (por encima del límite; se aceptó como una entrega)
- Commit: 9c694de

## T-24b · Asistente con IA: dentro del chat
- Spec: specs/001-lebauto.md (AC-21, AC-19, AC-36, AC-38) · directrices D-03, D-16, D-20 a D-26, D-28, D-31 a D-33, D-35
- Vuelta 1 · Develop: respuestas en streaming en «Tengo una pregunta», aviso de IA, «Detener», errores con reintento, historial solo con la conversación con la IA, enlaces a fichas completados en el servidor · Testing: FAIL (D-33: enlace codificado fuera de la lista; D-31: dos comportamientos sin test)
- Vuelta 2 · Develop: enlaces sin `%`, tests, y las preguntas sobre coches van directas a la IA (petición del humano) · Testing: FAIL (D-22/AC-38: una respuesta fija espera sin límite a la consulta de marcas)
- Vuelta 3 · Develop: tope común de 1,5 s · Testing: PASS
- Commit: pendiente
