# Pendientes y fallos conocidos

Lista viva de **lo que falla o falta por arreglar** en Lebauto. La mantiene el Orquestador: cada vez que Develop o
Testing detectan un fallo, una deuda o una decisión pendiente, se añade aquí; cuando una tarea lo resuelve, se
marca `[x]` con el commit. Al terminar el refactor, lo que quede sin marcar es el trabajo pendiente real.

- **Origen:** tarea en la que se detectó (detalle en `docs/AGENT_LOG.md`).
- **Destino:** tarea del `docs/REFACTOR_PLAN.md` que lo debería resolver (o «humano» si es una decisión).
- «Heredado» = ya fallaba antes del refactor.

## 1. Fallos que ve el usuario

| | Fallo | Dónde | Origen | Destino |
|---|---|---|---|---|
| [ ] | El flujo de **renting del chatbot** termina en «Lo siento, ha ocurrido un error interno» (paso `thankYouLeadGeneral` inexistente). Heredado. | `pods/chatbot/flows/renting.flow.ts` | T-11d | Tarea chatbot (humano: texto de cierre) |
| [ ] | En **soporte del chatbot**, «Sí, ¡gracias!» lleva al mismo error (`support_anotherQuestion_or_end` inexistente); `sellCar_thankYou` y `renting_thankYou` tampoco existen. Heredado. | `pods/chatbot/flows/` | T-11d | Tarea chatbot |
| [ ] | «Te mostraré algunos coches…» del chatbot **no lleva al catálogo** (`navigateTo` solo compacta el popup). Heredado. | `pods/chatbot` | T-11d | Tarea chatbot |
| [ ] | «Atrás» del chatbot **duplica mensajes** y a veces vuelve a otro paso. Heredado. | `pods/chatbot` | T-11d | Tarea chatbot |
| [x] | Estado vacío del catálogo **sin botón «limpiar filtros»** (AC-7). Heredado. | `pods/car-catalog/components/CarList.tsx` | T-07c | T-14 (resuelto en T-14b) |
| [x] | Precio máximo incoherente: el campo muestra 100000 pero al vaciarlo se aplica 1000000. Heredado. | `pods/car-catalog/components/carFilterRanges.ts` | T-07c | T-14 (resuelto en T-14b) |
| [x] | El **skeleton de recarga** no aparece al filtrar (filtrado en cliente) (AC-8). | catálogo | T-07a/T-07c | T-14 (resuelto en T-14b) |
| [x] | Errores del **formulario de venta en inglés** (mensajes por defecto de Zod) (AC-17, D-25). Heredado. | `pods/sell-car/sell-car.schema.ts` | T-11a | T-21b |
| [x] | Error de login de Supabase en inglés («Invalid login credentials») (AC-22). Heredado. | `pods/sign-in` | T-11c | T-17  (resuelto en T-17b) |
| [x] | Título del login «Sign in» en inglés y placeholder «Tú contraseña» (debe ser «Tu»). Heredado. | `pods/sign-in/components/SignInForm.tsx` | T-06/T-11c | T-17  (resuelto en T-17b) |
| [x] | Un **slug inexistente** (coche o cargador) muestra la página 404 pero responde **HTTP 200** (`notFound()` dentro de `Suspense`). Heredado. Resuelto en T-19a (`ensureStatic = "navigation"`, 404 real). | fichas `[slug]` | T-08a/T-09 | T-19a |
| [ ] | Sin JavaScript, el 404 de una ficha (`/coches-segunda-mano/[slug]`, `/cargadores/[slug]`) llega con el `<body>` vacío (sin navbar, h1 ni enlace de vuelta): Next 16.4.6 sirve su «recovery shell» al lanzar `notFound()` en un render bajo demanda; un `not-found.tsx` en el segmento no lo arregla (probado). Antes tampoco se veía el mensaje sin JS. Opciones: aceptarlo, comprobar el slug en `proxy.ts` (excepción a D-28) o revisarlo con versiones nuevas de Next. | fichas `[slug]` | T-19a | humano / Fase 5 |
| [x] | Ya no hay skeleton en las fichas: una navegación en cliente a un slug no generado en el build espera al render sin indicación visual. Valorar un indicador de navegación global (`useLinkStatus` o barra de progreso). | fichas `[slug]` | T-19a | T-20/T-22 (resuelto en T-22c: indicador `useLinkStatus` en los enlaces del navbar y del menú) |
| [x] | Formularios de **contacto y venta no funcionan sin JavaScript** (D-21). Heredado. Resuelto en T-21a (contacto) y T-21b (venta). | `pods/contact`, `pods/sell-car` | T-11b | T-21 |
| [x] | El resultado de contacto y venta **solo se ve en un aviso** que se cierra solo (sonner); debe verse también en la página. Heredado. Contacto resuelto en T-21a (mensaje persistente en la página, sin toast); venta en T-21b). | formularios | T-04b | T-21 |
| [x] | **Spinners y skeletons no se animan** (`animate-spin`/`animate-pulse` anulados, como en Tailwind 3). Heredado. | `styles/global.css` | T-03 | T-22 (resuelto en T-22a) |
| [x] | Sin JS, el carrusel de la portada no se puede desplazar en móvil (`overflow-hidden`). | `pods/home/components/HomeCardsCarousel.tsx` | T-10c | Fase 5 (resuelto en T-22b: scroll nativo con scroll-snap) |
| [x] | En escritorio, la portada pasa de carrusel a cuadrícula al hidratar (decidir con CSS en vez de `useMediaQuery`). Heredado. | `pods/home` | T-10c | Fase 5 (resuelto en T-22b: cuadrícula con CSS) |
| [ ] | En móvil, el catálogo salta de lista a cuadrícula al hidratar. Heredado. | `pods/car-catalog` | T-05d | Fase 5 |
| [ ] | Enlace «Ver todas las ofertas» de renting usa `?tipo=renting`, que el catálogo no entiende. Heredado. | `pods/renting` | T-10a | Tarea de contenido |
| [ ] | Potencia de cargadores sin formato español («7.4 kW»); `{x && …}` pintaría «0». | `pods/charger-detail` | T-09 | Fase 5 |
| [ ] | Imagen OG del listado de cargadores (`/cargadores/cargador-opengraph.png`) no existe. | `/cargadores` | T-09 | Fase 5 (SEO) |
| [ ] | JSON-LD de la portada con teléfono y dirección de ejemplo. | `pods/home/home.data.ts` | plan | Fase 5 (SEO) |
| [x] | El catálogo **no se ve sin JavaScript**: con PPR el listado va en streaming dentro de `<Suspense>` y sin JS solo queda el skeleton (los datos sí están en el HTML). Heredado. Decisión del humano (T-19): esperar a los datos para que se vea sin JS. | `/coches-segunda-mano` | T-19b (resuelto: listado en el HTML, `instant = false`) |
| [ ] | Con respuestas de más de 500 ms el listado provoca CLS 0,43–0,55 al llegar los resultados (valorar `min-block-size` mientras la transición está pendiente); cambiar de página con los enlaces no muestra el skeleton; «Ver resultados (N)» del móvil muestra el total anterior mientras carga. | `pods/car-catalog` | T-19/T-22 |
| [ ] | Si Supabase falla, el catálogo muestra «No se encontraron vehículos» como si no hubiera resultados; falta un estado de error propio. | `pods/car-catalog` | T-25 |

## 2. Decisiones pendientes del humano

| | Decisión | Origen |
|---|---|---|
| [x] | Vender tu coche: el año pasó de desplegable (últimos 30 años) a campo numérico (1950 – año actual + 1, validado en el servidor). ¿Se mantiene o se vuelve a un `<select>` nativo con los años? Validar también el nuevo mensaje de éxito («Hemos recibido tu solicitud de valoración…»).  Decisión del humano (2026-12-22): se mantiene el campo numérico. | T-21b |
| [ ] | Textos de cierre de los flujos de renting y soporte del chatbot (o que los proponga el Orquestador). | T-11d |
| [ ] | ¿Los coches **Reservados/Vendidos** deben seguir saliendo en el catálogo? (hoy salen; no son opción del filtro «Estado»). | T-07d |
| [ ] | Frase de ayudas «te guiará en todo el proceso de solicitud… el máximo beneficio posible»: ¿el concesionario tramita las ayudas? Si no, suavizarla. | T-10e |
| [ ] | «© 2025» fijo en el email de confirmación de contacto: ¿año actual? | T-05b |
| [ ] | Páginas de financiación, garantía, FAQ y legales: hoy los enlaces apuntan a `/contacto` o se quitaron; ¿se crean? | T-02c |
| [x] | Sign-up, recuperar y restablecer contraseña: **se borran** (decisión del humano; las cuentas de admin se gestionan en el panel de Supabase). Borrados junto con `actions.ts` y `/auth/callback` (resuelto en T-17a). | T-17a |
| [ ] | Quitar `/auth/callback` de las Redirect URLs de Supabase Auth (la ruta ya no existe). Si algún día se invitan admins por email, recrear un callback con `redirect_to` validado (el helper `safe-internal-path` está en git). | humano (panel de Supabase) |
| [ ] | ¿Se conecta el chatbot a la IA (`/api/chat`, RAG)? Hoy nadie lo llama. | T-24 |
| [ ] | Renovar el token de Hugging Face caducado en `.env.local` (y rellenar `OPENROUTER_API_KEY`, `CORREO_*`). | T-05a |
| [ ] | `SUPABASE_SECRET_KEY` + `pnpm db:upload-storage` (imágenes en Storage). | T-00b |

## 3. Accesibilidad (D-20 … D-26)

| | Pendiente | Dónde | Destino |
|---|---|---|---|
| [ ] | Contacto: mensajes como instrucción y venta como error (unificar el criterio entre formularios, MWG `required-field-feedback`); `text-gray-500/700` sin token en venta; a 375 px sin JS el campo con `autofocus` queda pegado abajo y su error fuera de la vista (`scroll-margin-block-end`); el error no se quita al corregir el campo hasta el siguiente envío. | `pods/contact`, `pods/sell-car` | T-22 |
| [x] | Filtros del catálogo: la región viva del error de rango conserva el texto viejo si la URL cambia desde fuera de `CarFilters` («Limpiar filtros» del estado vacío, enlace del navbar); derivar el anuncio del estado. El error desplaza el contenido del panel al aparecer. `RangeFilter` con ids fijos (usar `useId()`); título del panel `h2` y foco inicial en «Cerrar filtros»; «Abrir filtros» y el conmutador de vista a 40 px (heredado). | `pods/car-catalog` | T-22 (resuelto en T-22d1) |
| [ ] | Galería de la ficha: las flechas del teclado se capturan también con el foco en miniaturas y botones; título del visor `h2` (la guía recomienda `h1`); con reduced motion la capa saliente queda montada oculta; «Cómo llegar» no avisa de que abre otra pestaña; SVG de `CarDimensionsPerformance` con `fill` sin `sizes`; botón «Expandir imagen» invisible en táctil (heredado). | `pods/car-detail` | T-22 |
| [ ] | Chatbot: botones de la cabecera de 32/36 px (< 44); título del diálogo en `h3` (la guía pide `h1`); foco inicial en el primer botón de cabecera en vez del control principal; tras elegir una opción el foco cae a `body` (`ChatBot.tsx`, heredado); cierre por clic fuera manual en lugar de `closedby="any"`. | `pods/chatbot` | T-22 / tarea de diseño del chat |
| [x] | Menú móvil: «Cerrar menú» ignora también el teclado durante la entrada (0,8 s; 150 ms con reduce); limitar la guarda a puntero (`event.detail === 0` → cerrar) o solo a reduce. Sin JS el botón no abre el menú (heredado; estudiar `command`/`commandfor`). | `layouts/site/components/navbar/MobileMenuDialog.tsx` | T-22 (resuelto en T-22c: guarda solo para puntero; sin JS abre con `command`/`commandfor`) |
| [x] | Carrusel de testimonios: la rotación de 5 s no se puede pausar ni respeta `prefers-reduced-motion` (WCAG 2.2.2); puntos sin `aria-current` y de 12 px (< 44 px); avatar con `<img>` en vez de `next/image`. Heredado (visto en T-20a). | `pods/home/components/Testimonials*` | T-22 (resuelto en T-22b) |
| [ ] | Galería de la ficha: Enter no abre el visor; el foco no vuelve al cerrar; dos botones de cerrar; controles anidados en `role="button"`; ampliar solo con hover; flechas de 32 px; sin `role="status"`/`aria-roledescription`; slide sin reduced motion; Escape duplicado; scroll bloqueado con `overflow` en `body` (pasar a `<dialog>`). | `pods/car-detail/components/CarGallery*` | Fase 5 |
| [ ] | Popup del chatbot: no es `<dialog>`, sin nombre accesible ni gestión de foco, no cierra con Esc, mensajes sin `aria-live`, bloqueo de scroll en `body`, botones de 32 px. | `pods/chatbot/components` | Fase 5 |
| [x] | Filtros del catálogo: X de etiquetas sin `aria-label`/`type`; `Label` sin asociar en carrocería/puertas/plazas; falta `fieldset`/`legend`; `alt` repetido en la etiqueta medioambiental; marcas sin `aria-expanded`; `h3` antes del `h1`; casillas de 16 px. | `pods/car-catalog/components/filters` | Fase 5 (resuelto en T-22d1) |
| [x] | Formularios: `aria-invalid`/`aria-describedby` en errores, `autocomplete`, foco al primer error, `role="status"` del resultado; `z.flattenError` en vez de `flatten()`. | login T-17b, contacto T-21a, venta T-21b | T-21 / T-17 |
| [ ] | Avisos (sonner): `popover="manual"`, no cerrarse solos los importantes, X de 44 px. | `common/components/ui/sonner.tsx` | T-22 |
| [x] | Carruseles de la portada sin región `role="status"`; testimonios avanzan solos sin pausa ni reduced motion. | `pods/home` | T-22 (resuelto en T-22b) |
| [x] | Menú móvil curvo (framer-motion) sin reduced motion y pierde el foco al navegar. «Saltar al contenido» resuelto en T-22a (público y dashboard). | `layouts/site` | Fase 5 (resuelto en T-22c: el foco vuelve a «Abrir menú» tras navegar) |
| [x] | Navbar: botones de teléfono/WhatsApp con `aria-label` de chat y `<a>` dentro de `<button>`. | `layouts/site/components/Navbar.tsx` | Fase 5 (resuelto en T-22c) |
| [ ] | `CarLocationInfo` usa `onClick` con `window.location` en vez de enlaces `tel:`/mapa (no funciona sin JS). | `pods/car-detail` | Fase 5 |
| [ ] | FAQ de contacto y renting: pasar a `<details>`; doble `h2` en contacto; jerarquía de encabezados del hero de renting. | `pods/contact`, `pods/renting` | Fase 5 |
| [x] | Contraste: `FormMessage` resuelto en T-17b (token `--destructive-text`); scrollbar a 4,8:1 en T-22a. | `common` | T-17 / T-22 |
| [x] | Enlaces sociales del footer con `href="#"` y < 44 px. | `layouts/site/components/Footer.tsx` | Fase 5 (44 px en T-22c; `href="#"` se mantiene por decisión del humano, 2026-12-22) |
| [x] | Animaciones de tw-animate-css (diálogos, menús) sin `prefers-reduced-motion`. | global | T-22 (resuelto en T-22a: fundido de 100 ms con reduce) |

## 4. Seguridad y datos

| | Pendiente | Dónde | Destino |
|---|---|---|---|
| [ ] | HTML de los emails sin escapar los datos del usuario (D-15). | `core/mail/templates` | T-25 |
| [ ] | Leads del chatbot sin validar con Zod; `userData.email` usado como destinatario sin validar. | `pods/chatbot/api` | T-25 |
| [ ] | Honeypot y límite de envíos en contacto, venta y leads. | formularios | T-25 |
| [ ] | `console.log`/`console.error` con datos personales en los flujos y acciones del chatbot. | `pods/chatbot` | T-25 |
| [ ] | `/api/chat` devuelve `error.message` al cliente (D-16). | `app/api/chat/route.ts` | T-24 |
| [x] | `updateCarDocument` (`src/utils/carDocuments.ts`) es `"use server"`: queda expuesta como Server Action pública que solo comprueba la sesión, no el admin (permite gastar llamadas de embeddings); quitar `"use server"` y añadir `server-only`. | `src/utils/carDocuments.ts` | T-15c1b (resuelto en T-15c1b: `server-only` y solo la llaman acciones con `requireAdmin`) |
| [x] | `/auth/callback` sin validar `redirect_to` (borrado: ningún flujo lo usa); guarda de admin en el layout (`DashboardGate`) y en cada container del dashboard (`requireAdmin` con `cache()`); cookies refrescadas y cabeceras anti-caché conservadas en las redirecciones del proxy (resuelto en T-17a). | auth | T-17a |
| [ ] | Auth: «Acceso denegado» responde 200 (llega por streaming); sin JS el dashboard y esa pantalla se quedan en el skeleton; toda lectura futura del dashboard fuera de los 4 containers debe llamar a `requireAdmin()` (patrón DAL); comentarios de `core/mail/templates/*.ts` citan `app/actions/actions.ts`, ya borrado. | auth, `core` | T-17b / T-25 |
| [ ] | Auth: cookies de sesión sin `Secure` (valores por defecto de `@supabase/ssr`; `httpOnly=false` lo necesitan las subidas desde el navegador): valorar `cookieOptions: { secure: true }` en producción. Resumen de error del login debajo del botón (GOV.UK lo pone arriba). Botón de mostrar contraseña (guía `autofill-sign-in-form`). Documentar en la skill `nextjs-rendering-strategy` que `/sign-in` es ○ con `useActionState`. E2E de login/cierre de sesión (`Max-Age=0`) con usuario `@example.net`. | auth | T-25 / Fase 5 / Fase 7 |
| [ ] | `ui/button` (tamaño `default`) e `ui/input` miden 40 px en toda la app (D-23 pide 44): cambiar el valor por defecto es global. Borde `aria-invalid` del input 2,0:1 en oscuro (mín. 3:1). `AuthLayout` con altura mágica `h-[calc(100vh-24.8125rem)]`. | `common/components/ui`, `layouts` | Fase 5 |
| [x] | `signInAction` con su propio cliente de cookies persistentes; `AuthButton` con cliente de navegador y lectura del usuario en un efecto; `signOutAction` sin uso (borrado en T-17a; ahora existe `signOut` en `core/auth/sign-out.ts`, usado por «Acceso denegado»). `AuthButton` cierra sesión en el cliente y va a `/` (AC-29): pasarlo a `signOut`. | `pods/sign-in`, `layouts/dashboard` | T-17  (resuelto en T-17b) |
| [x] | `deleteCar` borra de `car_documents` en vez de `documentos`. | `app/supabase/supabase.ts` | T-15 (resuelto en T-15c1a: el borrado se apoya en el `on delete cascade` de `documentos`) |
| [x] | `is_admin()` (security definer) ejecutable por anon → revocado en la migración 0004 (T-13). | base de datos | T-13 |
| [ ] | `match_documentos` sigue ejecutable por anon (lo necesita el chatbot): aceptarlo o documentarlo frente al advisor de Supabase; valorar mover las funciones `security definer` a un esquema no expuesto. | base de datos | T-24 |
| [ ] | Función de trigger `features_set_position` con EXECUTE por defecto para public/anon (no explotable, no es RPC); revocar si el advisor lo marca; `check (position > 0)` si el dashboard permite reordenar. | base de datos | T-15 |
| [ ] | Instalar el CLI `supabase` para ejecutar `supabase db advisors` oficialmente (hoy se sustituyó por consultas SQL). | herramientas | mantenimiento |
| [ ] | Facetas del catálogo leen todas las filas (5 columnas) para sacar valores distintos; si la tabla crece, vista o RPC con `distinct`; `cacheTag('cars')` en la Fase 4; marcas ahora ordenadas de la más reciente a la más antigua. | `pods/car-catalog/api` | Fase 4 |

## 5. Calidad técnica y rendimiento

| | Pendiente | Dónde | Destino |
|---|---|---|---|
| [x] | N+1 en catálogo, ficha y portada: una consulta con relaciones embebidas por función (37/4/9 → 1 petición, T-14a). | `api/` de los pods públicos | T-14a |
| [ ] | N+1 en `fetchCars`/`fetchCarById` del dashboard (`app/supabase/supabase.ts`) y duplicación `HomeChargerRow`/charger-list. | `app/supabase/supabase.ts` | T-15 |
| [x] | Equipamiento de la ficha en orden por tipo: migración `features.position` (hoy alfabético desde T-14a, decisión del humano, AC-9). | base de datos, `pods/car-detail` | T-14c (resuelto en T-14c: migración 0005 aplicada) |
| [ ] | Orden de imágenes con empate de `created_at` (las 7 del Tesla) depende del orden físico: columna `car_images.position` (portada y reordenar en el dashboard). | base de datos | T-15 |
| [x] | Filtrado solo en servidor con `range()` (incluido `condition`), y volver a `router.replace` + skeleton. Ordenar por `created_at desc` y desempatar por `id` para una paginación estable (índices de la 0004). | `pods/car-catalog` | T-14 (resuelto en T-14b) |
| [x] | Unificar `CarRow` con las columnas del concesionario (T-14a; los tipos `Database` generados siguen pendientes). | `lib/definitions.ts` | T-14a |
| [x] | `cacheTag`/invalidación auditados y completos; `cacheLife('hours')` en las lecturas públicas (`minutes` si falla); `partialPrefetching: true` (resuelto en T-18). Los `instant = false` de las fichas pasan a T-19. | rutas | T-18 |
| [x] | Fichas `[slug]`: `generateStaticParams`, sin `instant = false`, sin `console.error` en el no-encontrado (`maybeSingle`); plan y skill alineados con la etiqueta global por tabla; el perfil 1d/1w de `/contacto`, `/renting`, `/gestion-de-venta` y las plantillas `[slug]` viene de `cacheLife("days")` en `getCurrentYear()` del Footer (resuelto en T-19a). | fichas, docs | T-19a |
| [x] | `getCatalogPage` con cliente anónimo y `'use cache'` por filtros/orden/página normalizados (resuelto en T-19b). | `pods/car-catalog` | T-19b |
| [x] | Navegar en cliente hacia el catálogo desde otra página ya no muestra skeleton (la ruta bloquea): se queda la página anterior hasta que llega. Valorar indicador con `useLinkStatus` o `ViewTransition`. | `/coches-segunda-mano` | T-22 (resuelto en T-22c: indicador en los enlaces del navbar; tarjetas sin indicador) |
| [ ] | Cada combinación de la query del catálogo crea una entrada de caché; valores inventados pueden expulsar entradas buenas del LRU. Descartar en `parseCatalogUrl` los valores que no estén en las facetas o limitar número/longitud. | `pods/car-catalog` | T-25 |
| [ ] | Comprobar la paginación con enlaces sin JS cuando haya más de 12 coches (e2e con datos de prueba que se borren). | `e2e/` | T-26 |
| [ ] | Contacto y venta: el teléfono cuenta caracteres, no cifras («aaaaaaaaa», «600 12 34», «12-34» pasan) aunque el mensaje habla de cifras; contar dígitos (decisión de producto: ¿formato español?). El éxito y el fallo del correo solo están cubiertos por Vitest (e2e con transporte simulado). | `pods/contact`, `pods/sell-car` | T-25 / T-26 |
| [ ] | El build muestra 1d/1w para el catálogo (ƒ) aunque el listado usa `hours` (informativo; seguramente del Footer). | `/coches-segunda-mano` | T-23 |
| [ ] | El 404 cacheado de un slug inexistente sale con `s-maxage=60, stale-while-revalidate=3540`: si se crea un coche con ese slug fuera del dashboard (sin `updateTag`), la CDN puede servir el 404 hasta una hora. | fichas `[slug]` | T-25 |
| [ ] | Falta e2e que compruebe el estado 404 de las fichas y el HTML completo de una ficha existente sin JS (D-34). | `e2e/` | T-26 |
| [ ] | Renombrar o borrar una característica en `/dashboard/caracteristicas` no regenera los documentos del chatbot (`documentos`) de los coches que la tienen (la ficha sí se refresca). | `pods/dashboard-features`, chatbot | T-24 |
| [x] | `'use client'` que sobran: SellYourCar, RentingBanner, los dos AdvisorBanner, `CarCardSkeleton` (resuelto en T-20a; testimonios en servidor con isla mínima). | `pods/home`, `common` | T-20a |
| [x] | sonner suma ~45 KB a todas las páginas (montado en el layout raíz). Resuelto en T-20a: medía 34,4 KiB; Toaster solo en contacto, venta, catálogo y dashboard. | `app/layout.tsx` | T-20a |
| [x] | framer-motion/motion-dom del Navbar y menú móvil (~117 KiB en todas las rutas públicas): resuelto en T-20b (CSS + `<dialog>`). | `layouts/site` | T-20b |
| [x] | Chatbot ~40 KiB en todas las rutas públicas: resuelto en T-20c (chunk bajo demanda, −10 KiB gzip por ruta). | `pods/chatbot` | T-20c |
| [x] | framer-motion en la galería de la ficha (108 KiB): resuelto en T-20d; framer-motion desinstalado del proyecto, ficha −55 KiB gzip. | `pods/car-detail` | T-20d |
| [x] | CLS del navbar al hacer scroll (≈0,011 a 1280 px, 0,002 a 375 px) en todas las rutas públicas: contenedor de enlaces de escritorio y `ml-4` del bloque móvil. Anterior a T-20b. | `layouts/site/components/navbar` | T-22 (resuelto en T-22c: CLS 0) |
| [ ] | `animate-fadeInAfterLoad` sigue en `CatalogShell` (la LCP llega ~130 ms después de la FCP; aislar si es el fundido) y en `charger-detail` (medido: no retrasa la LCP). | `pods/car-catalog`, `pods/charger-detail` | T-22a | T-22d |
| [ ] | Chevron de `ui/accordion` gira con transición de 200 ms también con reduce (`motion-safe:`). Selector global `[class*="animate-in"]` coincidiría con una futura clase `animate-infinite…`. | `common/components/ui`, `styles` | T-22a | T-22f |
| [ ] | Skip link del dashboard sin probar en el navegador (requiere sesión); el clic dentro de `<main tabindex=-1>` enfoca el main (alternativa MWG: apuntar al `h1`). | `layouts` | T-22a | T-26 |
| [ ] | Spinner con reduce gira a 6 s/vuelta en vez de detenerse (guía MWG `spinner`; decisión del Orquestador). | `styles/animations.css` | T-22a | — |
| [ ] | `embla-carousel-react` y `common/components/ui/carousel.tsx` ya no los importa nadie (D-37/D-32): desinstalar y borrar el componente. | `package.json`, `common/components/ui` | T-22b | T-22f |
| [ ] | `ScrollCarousel` en modo cuadrícula (≥1024 px) conserva `aria-roledescription="carrusel"` y etiquetas «1 de 8» aunque solo se ven 4; el track no lleva `tabindex=0` en ese modo. Carrusel con rebobinado en los extremos en vez del bucle continuo de MWG (decisión consciente). | `pods/home/components/ScrollCarousel.tsx` | T-22b | T-22f |
| [ ] | Retratos de testimonios servidos desde randomuser.me vía `remotePatterns`: alojarlos en `public/` o Storage. Tarjeta de testimonio `bg-white` fija (si se activa `.dark`, revisar contraste). `role="banner"` en la `<section>` del hero dentro de `main` es dudoso. | `pods/home`, `next.config.ts` | T-22b | T-22c / T-23 |
| [ ] | Menú móvil sin JS: en navegadores sin Invoker Commands (Safari < 26.2, Firefox < 144) «Abrir menú» no hace nada; sin JS no se cierra pulsando fuera. Con reduced motion el punto de «cargando» se confunde con el de la página activa (otra forma o color). A 768 px con scroll el logo queda pegado a «Inicio» y dos enlaces ocupan dos líneas (`gap` o menú de escritorio desde `lg`). | `layouts/site/components/navbar` | T-22c | T-22f |
| [ ] | Encabezados: salto h1→h3 en la portada y en `/renting`. Aviso de Next por `scroll-behavior: smooth` sin `data-scroll-behavior="smooth"` en `<html>`. Los enlaces de tarjetas no muestran indicador de navegación. | `pods/home`, `pods/renting`, `app/layout.tsx` | T-22c | T-22e |
| [ ] | Filtros del catálogo: «Ver todas las marcas» sin `aria-expanded`; dos `role="status"` de filtros en el DOM (el del `aside` oculto en móvil: montar `CarFilters` del lateral solo en escritorio); «Tipo de Carrocería» con mayúscula; tests de `filtersButtonLabel` nombran AC-4; con «atrás» a la URL del valor corregido el error vuelve a anunciarse. | `pods/car-catalog/components/filters` | T-22d1 | T-22d2 |
| [ ] | Sin JS, el contenedor del catálogo se capturó con opacidad 0 por `animate-fadeInAfterLoad` (`CatalogShell`): confirmar y quitar. | `pods/car-catalog/components/CatalogShell.tsx` | T-22d1 | T-22d2 |
| [ ] | Cambios visibles de T-22d1 para validar: etiquetas de filtros activos de 44 px y clicables enteras, filas de casillas de 44 px (panel más largo), ~40 px reservados bajo cada filtro de rango para el error. | `pods/car-catalog` | T-22d1 | humano |
| [x] | `animate-fadeInAfterLoad` en la sección de la ficha anima la opacidad desde 0 durante 0,5 s y puede retrasar la LCP medida. | `pods/car-detail` | T-22 (resuelto en T-22a) |
| [x] | Imágenes de randomuser.me precargadas y no usadas (aviso de consola), probablemente de los testimonios. | `pods/home` | T-22 (resuelto en T-22b) |
| [ ] | Si falla la descarga del chunk del chat, el aviso (`ChatPopupLoadError`) no es un diálogo (sin fondo, Escape ni foco) y no permite reintentar sin recargar. | `pods/chatbot` | T-25 |
| [ ] | Safari/iOS: sin bloqueo en `body`, la página puede desplazarse detrás del chat abierto (mejora progresiva de `overscroll-behavior`); comprobar en dispositivo. | `pods/chatbot`, menú móvil | T-26 |
| [x] | El toast de rango inválido de los filtros obligaba a montar sonner en el catálogo: resuelto en T-20e (error junto al campo, sonner fuera de la ruta). | `pods/car-catalog` | T-20e |
| [ ] | El catálogo envía en el payload RSC las tarjetas de las dos vistas (HTML de 149 a 372 KiB sin comprimir, +7,9 KiB gzip; neto −6,9 KiB con el JS). Una sola tarjeta que cambie de forma con CSS según `data-view` quitaría un árbol y el salto lista/cuadrícula al hidratar. | `pods/car-catalog` | Fase 5 |
| [ ] | Radix Select sigue en el catálogo (orden y puertas, 19,8/6,7 KiB + popper): valorar `<select>` nativo (cambio visual). | `pods/car-catalog` | T-22 |
| [x] | El Toaster quedó dentro de `<ViewTransition>` del layout raíz (antes fuera): comprobar visualmente que no se captura en las transiciones. | layouts | T-22 (resuelto en T-22a: comprobado, sin problema) |
| [ ] | zod + react-hook-form en `/sign-in` (~145 KiB descomprimidos); contacto resuelto en T-21a (−55,5 KiB gzip). | formularios | T-21 |
| [ ] | Actualizar la skill `modern-web-guidance` (instalada 2026_11_16; hay 2026_12_03). | `.claude/skills` | humano / limpieza |
| [ ] | Retirar `tailwind-v3-compat.css` cuando los `space-*` pasen a `gap`. | `styles` | Fase 5 |
| [x] | `Pagination` sin usos (usarlo en T-14 o borrarlo). | `common/components/Pagination.tsx` | T-14 (resuelto en T-14b) |
| [ ] | `CarCardGrid` con dominio dentro de `common/`. | `common/components` | revisar |
| [ ] | `common/helpers/slug.ts` (`generateVehicleSlug`, `generateChargerSlug`) es lógica de dominio dentro de `common/`: moverlo a `core/`. | `common/helpers/slug.ts` | limpieza |
| [x] | Ficheros grandes del dashboard: `ChargerFormDialog` 434 → 156 (T-12c) y `VehicleFormDialog` 879 → 123 (T-12e). | pods del dashboard | T-12 |
| [ ] | `playwright.config.ts` arranca el servidor en el puerto 3000 (reservado al humano): cambiar el puerto del `webServer` antes de escribir los e2e. | `playwright.config.ts` | T-26 |
| [ ] | Tests e2e (Playwright) de los flujos principales: catálogo, ficha, contacto, venta, login, portada → catálogo.; paginación del catálogo con más de 12 coches (datos de prueba). | `e2e/` | T-26 |
| [ ] | Comentarios desactualizados: `scripts/seed/catalog-values.ts:8`, `charger-list.api.ts`. | varios | limpieza |
| [ ] | Actualizar la skill modern-web-guidance (hay versión 2026_11_26). | `.claude/skills` | mantenimiento |
| [ ] | Dashboard sin revisar en el navegador (no hay usuario de prueba con sesión). | dashboard | T-12/T-15 |
| [x] | Overview del dashboard con datos reales de `cars`: total, altas del mes, valor del inventario y precio medio; altas por mes (12 meses, `Europe/Madrid`); reparto por carrocería y combustible con tabla accesible; recientes con `condition`; fechas es-ES, `formatCurrency`, icono serializable (resuelto en T-16). | `pods/dashboard-overview` | T-16 |
| [ ] | Overview del dashboard: si el inventario llega a miles de coches, sustituir la lectura paginada por una RPC agregada (count/sum/avg/group by mes en Madrid; necesita migración). A 375 px el skeleton difiere ~20 px por descripciones en dos líneas, y la tabla de reparto reserva 5 filas aunque haya menos categorías. Si existiera una categoría llamada «Otros» y se agrupara, saldrían dos filas «Otros». Los porcentajes redondeados pueden no sumar 100. | `pods/dashboard-overview` | Fase 4 / Fase 5 |
| [ ] | `CardTitle` de shadcn siempre es `h3`: las pantallas que lo usan justo bajo un `h1` se saltan el `h2` (D-20). En `dashboard-overview` se evita con `h2` propios; revisar el resto. | `common/components/ui/card.tsx` y usos | Fase 5 |
| [x] | Las rutas del dashboard salen ○: ahora todas son ◐ con la guarda de admin en el hueco dinámico (resuelto en T-16/T-17a). | dashboard | T-17a |
| [x] | Dashboard de características: carga en el servidor con skeleton, Server Actions con `requireAdmin` + Zod + `updateTag`, diálogo y edición en línea con validación (resuelto en T-15a). | `pods/dashboard-features` | T-15a |
| [ ] | Dashboard de características: falta `<caption>` y región `status` del orden; el CRUD necesita JS (diálogo de Radix, D-21); un nombre duplicado muestra el mensaje genérico (se podría distinguir el 23505); el skeleton usa `aria-busy` y no la región de estado retrasada de la guía `skeleton`. | `pods/dashboard-features` | Fase 5 |
| [x] | Dashboard de cargadores: carga en el servidor con skeleton, Server Actions (admin + Zod + `updateTag('chargers')`), subida con URL firmada, borrado de imágenes en el servidor, `chargerSchema` en el pod y `lib/validations.ts` borrado, «Imagen Principal» con etiqueta y `name`, botón de quitar imagen visible y de 44 px (resuelto en T-15b). | `pods/dashboard-chargers` | T-15b |
| [ ] | Cargadores (dashboard): imágenes huérfanas si se sube y falla el guardado (y las `temp-*` nunca se mueven a `chargers/<id>/`) → limpieza periódica; dos altas podrían apuntar al mismo `temp-*`; al elegir un fichero no válido tras uno válido se conserva el anterior; `URL.createObjectURL` sin revocar; guardar la URL canónica (`new URL(url).href`); el formulario necesita JS y no tiene `fieldset`/`legend`. | `pods/dashboard-chargers` | T-21 / Fase 5 |
| [ ] | Las imágenes de los 6 cargadores están en `/public/cargadores/` (rutas relativas): decidir si se suben a Storage. | datos | humano |
| [ ] | Buscador de la tabla de cargadores compara la categoría con la clave interna («home») y no con la etiqueta en español («Doméstico»). Heredado. | `pods/dashboard-chargers/dashboard-chargers.table.ts` | T-15 |
| [ ] | `ChargerFormValues` duplicado y sin uso en `lib/definitions.ts`. | `lib/definitions.ts` | T-15 |
| [x] | `nextSort` duplicado en los pods del dashboard → `common/helpers/sort.ts` + `common/components/SortableHead.tsx` (T-12d). | pods del dashboard | T-12d |
| [x] | Dashboard de vehículos: carga en el servidor en una consulta (sin N+1) con skeleton y borrado con Server Action (admin + Zod + cascade + Storage + `updateTag('cars')`) (resuelto en T-15c1a). | `pods/dashboard-vehicles` | T-15c1a |
| [ ] | Dashboard de vehículos: carga en cliente con `useEffect` («Cargando vehículos...», D-22, D-28); FeaturesManagerDialog vuelve a pedir las características al abrirse; selección de imágenes con `div onClick` (no accesible por teclado, `key={index}`); el diálogo promete «reordenar» pero no existe ordenar ni marcar principal (AC-24); subida secuencial sin signed URLs; tabla sin `<caption>` ni región `status`. | `pods/dashboard-vehicles` | T-15 |
| [x] | Vehículos (dashboard): imágenes con subida firmada (`cars/<id>/<uuid>.<ext>` con extensión del MIME en minúsculas), guardado con `saveCarImagesAction` (solo cambios, orden conservado, borrado en Storage al guardar), id en minúsculas en `deleteCarAction`, selección con `<button aria-pressed>`; URLs de imagen solo canónicas en vehículos y cargadores (resuelto en T-15c2a). | `pods/dashboard-vehicles`, `pods/dashboard-chargers` | T-15c2a |
| [x] | Vehículos (dashboard): características con `saveCarFeaturesAction` (solo cambios + documento + `updateTag('cars')`) y `createCarFeatureAction` (`updateTag('features')`), lista cargada en el servidor; fuera `refreshCarAction`, `updateCar`, `fetchFeatures`, `createFeature`, `legacy.ts` y `src/utils/mappers.ts`; regla del nombre en `core/features` (resuelto en T-15c2b). | `pods/dashboard-vehicles` | T-15c2b |
| [x] | `src/app/supabase/` retirado: `chatbot.ts` usa el cliente anónimo de servidor (`createPublicClient`) con `server-only`; el cliente de navegador solo queda en `AuthButton` y en las subidas firmadas (resuelto en T-15d). | `app/supabase/supabase.ts`, `utils/chatbot.ts` | T-15d |
| [ ] | `public.documentos` está vacía en la base nueva: el chatbot no tiene contexto RAG hasta generar los embeddings (depende del token de HF caducado). `chatbot.ts` sigue en `src/utils/` con `console.*` (algunos comentados). Comentarios en `home.api.ts`, `charger-detail.api.ts` y `charger-list.api.ts` citan la ruta borrada `src/app/supabase/supabase.ts`. | `utils/chatbot.ts`, base de datos | T-24 |
| [ ] | La lista de características del diálogo de un coche se carga una vez por visita (no ve altas o renombres hechos en otra pestaña hasta recargar); el guardado de características son dos escrituras no atómicas. | `pods/dashboard-vehicles` | Fase 4 / RPC |
| [ ] | AC-24 pide ordenar las imágenes o marcar la principal y no existe (hoy la principal es la primera): decidir si se añade (cambio de UX). Imágenes subidas y canceladas quedan huérfanas en `cars/<id>/`. Un coche de la semilla tiene sus 7 imágenes con el mismo `created_at` (orden no garantizado): migración que reparta los `created_at` o columna de posición. El guardado de imágenes son dos escrituras no atómicas (RPC si se quiere atómico). El aviso «Verifica los permisos en Supabase…» usa jerga técnica (D-25). | `pods/dashboard-vehicles`, base de datos | humano / Fase 5 |
| [ ] | Un coche sin marca, modelo, año, estado ni ubicación no aparece en la tabla del dashboard ni con la búsqueda vacía. Heredado. | `pods/dashboard-vehicles/dashboard-vehicles.table.ts` | T-15 |
| [ ] | `filterFeaturesByName` (vehículos) duplica el filtro de `dashboard-features`; valorar subirlo a `common`. | pods del dashboard | limpieza |
| [x] | Formulario de vehículos: el alta arranca en «Seminuevo» pero el `reset` pone «Nuevo», que no es opción del select; puertas y plazas dicen «al menos 2» con `min(1)`; año máximo calculado al cargar el módulo; `form.watch` impide que React Compiler optimice el diálogo (`useWatch`); sincronización con `useEffect` + `reset` (montar con `key`). Heredado. | `pods/dashboard-vehicles/components/vehicle-form` | T-15 (resuelto en T-15c1b: «Seminuevo», «al menos 1»/`max(9)`, año validado en ejecución, `useWatch`, diálogo montado con `key`) |
| [ ] | Formulario de vehículos: los selects de puertas (2–5) y plazas (2–9) no ofrecen 1 aunque el esquema y la base lo admiten; un error en un campo eléctrico con combustible no eléctrico abre «Técnico» pero el campo no está montado; el documento del chatbot guarda ids de características y no nombres; falta e2e del foco en el primer error. Heredado. | `pods/dashboard-vehicles` | Fase 5 / T-24 / T-26 |
| [ ] | Accesibilidad del formulario de vehículos: errores de pestañas ocultas no visibles ni enfocados, paneles sin `hidden="until-found"`, radios/`<select>` nativo en lugar de Radix, `required` y marca visual, `inputmode`/`min`, `fieldset`/`legend` en el bloque eléctrico, «Guardar» no se desactiva al enviar. | `pods/dashboard-vehicles` | Fase 5 |
| [ ] | Duplicados entre formularios del dashboard: alias `*-form.types.ts`, arnés de `renderToStaticMarkup` de los tests (helper de test en `common/`), bloque de casilla con descripción. | pods del dashboard | limpieza |
