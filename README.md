# Lebauto

Web de un **concesionario de coches de segunda mano y vehículos eléctricos** para el mercado español, con un
**panel de administración** para gestionar el stock. Incluye catálogo con filtros, fichas de coche, cargadores
para vehículo eléctrico, renting, tasación («vende tu coche»), contacto y un chatbot guiado.

El proyecto se está **refactorizando a Next.js 16** con un **equipo de agentes de IA** (Orquestador, Develop y
Testing) que trabaja tarea a tarea con una spec, una revisión estricta y un registro público de cada paso
(ver [Cómo se ha construido](#cómo-se-ha-construido-equipo-de-agentes)).

- Spec funcional: [`specs/001-lebauto.md`](specs/001-lebauto.md) · Base de datos: [`specs/002-base-de-datos.md`](specs/002-base-de-datos.md)
- Plan del refactor: [`docs/REFACTOR_PLAN.md`](docs/REFACTOR_PLAN.md) · Registro de tareas: [`docs/AGENT_LOG.md`](docs/AGENT_LOG.md)
- Fallos y decisiones pendientes: [`docs/PENDIENTES.md`](docs/PENDIENTES.md) · Peso del JS por ruta: [`docs/BUNDLE.md`](docs/BUNDLE.md)

---

## Índice

1. [Qué se puede hacer](#qué-se-puede-hacer)
2. [Panel de administración](#panel-de-administración)
3. [Stack](#stack)
4. [Arquitectura](#arquitectura)
5. [Estructura del proyecto](#estructura-del-proyecto)
6. [Base de datos y seguridad](#base-de-datos-y-seguridad)
7. [Puesta en marcha](#puesta-en-marcha)
8. [Scripts](#scripts)
9. [Cómo se ha construido: equipo de agentes](#cómo-se-ha-construido-equipo-de-agentes)
10. [Estado del refactor](#estado-del-refactor)

---

## Qué se puede hacer

### Parte pública

| Pantalla | Ruta | Qué ofrece |
|---|---|---|
| **Portada** | `/` | Hero, marcas, categorías (Km0, Ocasión… enlazan al catálogo filtrado), coches eléctricos reales, cargadores destacados, calculadora de ahorro eléctrico, ayudas (sin cifras concretas), testimonios y llamadas a la acción. |
| **Catálogo** | `/coches-segunda-mano` | Listado en **cuadrícula o lista** con filtros por marca y modelo, carrocería, combustible, color, ubicación, estado (Ocasión, Seminuevo, Km0…), precio, año, kilómetros, puertas y plazas. Orden (recientes, precio, km) y paginación de 12. Los filtros viven en la URL (enlace compartible) y se aplican en el servidor. **Se ve sin JavaScript.** |
| **Ficha de coche** | `/coches-segunda-mano/[slug]` | Galería con visor a pantalla completa, datos principales, equipamiento agrupado por tipo, dimensiones y prestaciones, ubicación con mapa, **simulador de financiación** y formas de contacto. Prerenderizada en el build; un slug inexistente devuelve **404**. |
| **Cargadores** | `/cargadores`, `/cargadores/[slug]` | Listado de cargadores (doméstico, comunitario, empresa) y ficha con potencia, conector, eficiencia, dimensiones, garantía y compatibilidad. |
| **Renting** | `/renting` | Ofertas, servicios incluidos, proceso y preguntas frecuentes. |
| **Vende tu coche** | `/gestion-de-venta` | Formulario de tasación: datos personales y del coche. El concesionario recibe un email y el usuario su confirmación. |
| **Contacto** | `/contacto` | Formulario de contacto, mapa y preguntas frecuentes. |
| **Chatbot** | En todas las páginas públicas | Botón flotante que abre un asistente guiado con flujos de **comprar coche, vender coche, renting, recomendación y soporte** (FAQ, petición de llamada, email). Los flujos que piden datos envían el lead por email. Se descarga solo al abrirlo. |

Los formularios (contacto, tasación y login) **funcionan sin JavaScript**: validan en el servidor, muestran los
errores en español junto a cada campo, conservan lo escrito y dejan el resultado visible en la página.

---

## Panel de administración

### Acceso

- Login en **`/sign-in`** con email y contraseña (Supabase Auth). Los errores no revelan si el email existe.
- **No hay registro público ni recuperación de contraseña**: las cuentas se crean y restablecen desde el panel
  de Supabase y se convierten en administrador con `pnpm db:make-admin <email>`
  (pasos en [`docs/BASE_DE_DATOS.md`](docs/BASE_DE_DATOS.md#dar-de-alta-al-administrador)).
- Sin sesión, cualquier ruta `/dashboard/**` redirige a `/sign-in`. Con sesión pero **sin ser admin** se ve una
  pantalla «Acceso denegado» con botón para cerrar sesión. La comprobación se hace en el servidor (proxy,
  layout del dashboard, cada página y cada Server Action) y además la base de datos lo impone con RLS.
- Cerrar sesión desde el menú lateral vuelve a `/sign-in`.

### Pantallas

| Pantalla | Ruta | Qué se puede hacer |
|---|---|---|
| **Resumen** | `/dashboard` | Estadísticas reales: total de vehículos, altas este mes, valor del inventario y precio medio; gráfico de **altas por mes** (últimos 12 meses); distribución por **carrocería** y por **combustible**; últimos vehículos añadidos. |
| **Vehículos** | `/dashboard/vehiculos` | Tabla ordenable con búsqueda. **Crear, editar y borrar** coches con un formulario por secciones (datos básicos, precio, detalles, técnica, eléctrico y descripción). **Gestionar imágenes** (subir y eliminar; la primera es la principal) y **características** de cada coche (marcar/desmarcar y crear nuevas al vuelo). El slug se genera solo. |
| **Cargadores** | `/dashboard/cargadores` | **Crear, editar y borrar** cargadores: datos básicos, precio, detalles técnicos, descripción, etiquetas y foto. |
| **Características** | `/dashboard/caracteristicas` | **Crear, editar y borrar** las características (equipamiento) que se asignan a los coches. |

Los cambios se ven al instante en la tabla (`useOptimistic`) y, al confirmarse, **invalidan la caché** pública
(`updateTag`): el catálogo, la ficha afectada y la portada muestran el dato nuevo sin esperar.

---

## Stack

| Capa | Tecnología |
|---|---|
| Framework | **Next.js 16.4** (App Router, **Cache Components**: `'use cache'`, `cacheLife`, `cacheTag`/`updateTag`, PPR, `proxy.ts`, typed routes) |
| UI | **React 19.3** (Server Components, Server Actions, `useActionState`, `useOptimistic`, `useSyncExternalStore`) con **React Compiler** |
| Lenguaje | **TypeScript 5.9** |
| Estilos | **Tailwind CSS 4** (tokens en `@theme`) + **shadcn/ui** sobre Radix UI · animaciones con CSS (`@starting-style`, `<dialog>` nativo, `prefers-reduced-motion`) |
| Datos | **Supabase**: Postgres + Auth + Storage + **RLS** + **pgvector**, con `@supabase/ssr` |
| Validación | **Zod 4** (en el servidor) |
| Correo | **nodemailer** |
| IA (chatbot) | Embeddings de **Hugging Face** + chat por **OpenRouter** (RAG sobre `match_documentos`) |
| Gráficos y carrusel | recharts (solo dashboard) · embla (portada) |
| Tests | **Vitest** (unitarios) · **Playwright** (e2e, en T-26) |
| Calidad | ESLint 9 (`eslint-config-next`) · `tsc --noEmit` |
| Despliegue | **Vercel** |
| Paquetes | **pnpm** |

---

## Arquitectura

### Pods

El código se organiza **por funcionalidad** (arquitectura de pods, skill
[`pods-architecture`](.claude/skills/pods-architecture/SKILL.md)):

- `src/app/`: las rutas son **finas**; solo componen el layout y el container del pod.
- `src/pods/<funcionalidad>/`: todo lo de una funcionalidad. `api/` (consultas `server-only` y Server Actions),
  `*.container.tsx` (Server Component que carga datos), `*.component.tsx`, `components/`, `*.vm.ts` (ViewModel),
  `*.mappers.ts` (base de datos → ViewModel) y un barrel `index.ts`, que es lo único que se importa desde fuera.
- `src/core/`: infraestructura compartida (Supabase, auth, correo, caché, env).
- `src/common/`: piezas sin dominio (componentes shadcn, helpers, hooks).
- `src/layouts/`: marcos de página (site, dashboard, auth).

### Renderizado por ruta

Cada ruta sigue la estrategia de la skill [`nextjs-rendering-strategy`](.claude/skills/nextjs-rendering-strategy/SKILL.md):

| Ruta | Render | Por qué |
|---|---|---|
| `/`, `/cargadores`, `/renting`, `/contacto`, `/gestion-de-venta`, `/sign-in` | ○ Estática | Datos con `'use cache'` (`hours`) y etiquetas por tabla; 0 consultas por visita. |
| `/coches-segunda-mano/[slug]`, `/cargadores/[slug]` | ○ Estática por slug | `generateStaticParams` + `ensureStatic = "navigation"`: slugs nuevos se generan en su primera visita y los inexistentes dan 404 real. |
| `/coches-segunda-mano` | ƒ Dinámica | Espera a los datos para que el listado salga en el HTML (visible sin JS); la consulta se cachea por filtros, orden y página. |
| `/dashboard/**` | ◐ PPR | Marco estático y contenido en `<Suspense>`, con comprobación de admin en el servidor. |
| `/api/chat` | ƒ | Asistente con RAG. |

Las islas de cliente (`'use client'`) son las mínimas: filtros, galería, simulador, menú móvil, chatbot,
diálogos y gráficos. El JS de primera carga por ruta está medido en [`docs/BUNDLE.md`](docs/BUNDLE.md).

---

## Estructura del proyecto

```
lebauto/
├── CLAUDE.md                 # Instrucciones del Orquestador (agente principal)
├── AGENTS.md                 # Aviso de Next.js 16 para agentes
├── .claude/
│   ├── agents/
│   │   ├── develop.md        # Subagente programador
│   │   └── testing.md        # Subagente revisor + DIRECTRICES D-xx
│   └── skills/               # Skills del proyecto y oficiales (ver abajo)
├── .mcp.json                 # MCP Context7 (documentación de librerías)
├── specs/                    # Specs con criterios AC-n
├── docs/                     # Plan, registro de agentes, pendientes, bundle, base de datos
├── supabase/
│   ├── migrations/           # SQL versionado (0001_schema … 0005_features_position)
│   └── seed/                 # Datos y fotos de demostración
├── scripts/                  # migrate, check-rls, seed-demo, upload-storage, make-admin, bundle-firstload
├── e2e/                      # Tests Playwright (T-26)
└── src/
    ├── proxy.ts              # Sesión de Supabase y protección de /dashboard y /sign-in
    ├── app/
    │   ├── (site)/           # Rutas públicas: portada, catálogo, fichas, cargadores, renting, venta, contacto
    │   ├── (dashboard)/      # /dashboard, /vehiculos, /cargadores, /caracteristicas
    │   ├── (auth-pages)/     # /sign-in
    │   ├── api/chat/         # Asistente con RAG
    │   ├── layout.tsx · not-found.tsx
    ├── pods/
    │   ├── home/ · car-catalog/ · car-detail/ · charger-list/ · charger-detail/
    │   ├── renting/ · sell-car/ · contact/ · chatbot/ · sign-in/
    │   └── dashboard-overview/ · dashboard-vehicles/ · dashboard-chargers/ · dashboard-features/
    ├── core/
    │   ├── supabase/         # Clientes server, public (anónimo, cacheable), browser y proxy
    │   ├── auth/             # getUser, requireAdmin (cache), signOut
    │   ├── cache/tags.ts     # Etiquetas de caché: cars, chargers, features
    │   ├── mail/             # nodemailer y plantillas
    │   ├── features/ · env.ts · env.public.ts
    ├── common/
    │   ├── components/ui/    # shadcn/ui
    │   ├── components/       # SubmitButton, FormMessage, Pagination, tarjetas…
    │   ├── helpers/ · hooks/
    ├── layouts/              # site (navbar + footer + chat) · dashboard (sidebar + gate) · auth
    ├── styles/global.css     # Tailwind 4 + tokens
    └── utils/                # Restos por migrar en T-24 (chatbot RAG, embeddings)
```

---

## Base de datos y seguridad

- Esquema, RLS, Storage e índices en [`supabase/migrations/`](supabase/migrations/). Se aplican con
  `pnpm db:migrate`, que solo ejecuta las migraciones que faltan. Detalle en [`docs/BASE_DE_DATOS.md`](docs/BASE_DE_DATOS.md).
- **RLS en todas las tablas**: lectura pública solo de catálogo, cargadores y características; escrituras solo
  para administradores (`public.is_admin()`). `pnpm db:check-rls` lo comprueba como anónimo, usuario y admin
  dentro de una transacción que se deshace.
- La app **nunca** usa la service role key; los datos públicos se leen con el cliente anónimo y se cachean.
- Toda entrada del usuario se valida con Zod en el servidor. Las Server Actions del dashboard comprueban que el
  usuario es admin antes de escribir.

---

## Puesta en marcha

Requisitos: Node 22+, pnpm y un proyecto de Supabase.

```bash
pnpm install
cp .env.example .env.local   # y rellena los valores
```

| Variable | Para qué |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Conexión de la app con Supabase. |
| `NEXT_PUBLIC_SITE_URL` | URL pública (metadatos y enlaces en emails). |
| `DATABASE_URL` | Scripts de base de datos (Transaction pooler, puerto 6543). |
| `SUPABASE_SECRET_KEY` | Solo `pnpm db:upload-storage`. Nunca en `src/` ni en Vercel. |
| `CORREO_HOST`, `CORREO_PORT`, `CORREO_USUARIO`, `CORREO_PASS` | Envío de emails (nodemailer). |
| `HUGGINGFACE_API_KEY`, `OPENROUTER_API_KEY` | IA del chatbot. |

Base de datos vacía → datos de demostración:

```bash
pnpm db:migrate
pnpm db:check-rls
pnpm db:upload-storage
pnpm db:seed-demo
pnpm db:make-admin persona@dominio.es
```

Desarrollo:

```bash
pnpm dev
```

---

## Scripts

| Comando | Qué hace |
|---|---|
| `pnpm dev` / `pnpm build` / `pnpm start` | Desarrollo, build de producción y servidor de producción. |
| `pnpm lint` | ESLint. |
| `pnpm typecheck` | `next typegen` + `tsc --noEmit`. |
| `pnpm test` | Tests unitarios con Vitest. |
| `pnpm test:e2e` | Tests end-to-end con Playwright. |
| `pnpm db:migrate` | Aplica las migraciones pendientes de `supabase/migrations/`. |
| `pnpm db:check-rls` | Comprueba las políticas RLS. |
| `pnpm db:seed-demo` | Carga coches, características y cargadores de demostración. |
| `pnpm db:upload-storage` | Sube las fotos de demostración al bucket. |
| `pnpm db:make-admin <email>` | Convierte un usuario de Supabase Auth en administrador. |
| `node scripts/bundle-firstload.mjs` | Resume el JS de primera carga por ruta (método en [`docs/BUNDLE.md`](docs/BUNDLE.md)). |

---

## Cómo se ha construido: equipo de agentes

El refactor lo hace un equipo de tres agentes de **Claude Code** con reglas escritas en el repositorio. El
humano decide el producto (alcance, UX, datos) y aprueba cada tarea.

| Agente | Definición | Papel |
|---|---|---|
| **Orquestador** | [`CLAUDE.md`](CLAUDE.md) | Agente principal. No programa la app: escribe la spec, divide el trabajo en tareas pequeñas, encarga cada una a Develop, la manda revisar a Testing, decide, registra y hace commit. |
| **Develop** | [`.claude/agents/develop.md`](.claude/agents/develop.md) | Subagente programador. Implementa la tarea a partir de un brief autocontenido, con tests, y comprueba lint, typecheck, test, build y el comportamiento real en el navegador. |
| **Testing** | [`.claude/agents/testing.md`](.claude/agents/testing.md) | Subagente revisor. No toca código: revisa el diff real, reproduce los comandos, prueba en el navegador (375 px, sin JS, movimiento reducido) y comprueba cada criterio `AC-n` y cada **directriz `D-xx`**. Responde `VEREDICTO: PASS` o `FAIL` con fichero, línea y corrección. |

### Flujo de cada tarea

```
Spec (AC-n) ──► Orquestador escribe el brief ──► Develop implementa
                                                     │
                     ┌───────── FAIL (fallos D-xx literales) ◄── Testing revisa
                     ▼                                              │ PASS
               Develop corrige (máx. 3 vueltas)                     ▼
                                                 Orquestador cierra: AGENT_LOG + PENDIENTES
                                                 + plan + commit + git push
```

1. **Spec**: si la tarea cambia el comportamiento, el Orquestador actualiza [`specs/`](specs/) con criterios `AC-n`.
2. **Encargo**: brief con objetivo, criterios, ficheros afectados y lo que queda fuera. Una tarea toca un pod y
   unas 300 líneas como mucho; si no, se divide (por eso hay T-20a … T-20e).
3. **Revisión**: Testing recibe el mismo brief y el resumen de Develop.
4. **Bucle**: con FAIL, el Orquestador devuelve a Develop la lista de fallos **literal**; máximo 3 vueltas.
5. **Cierre**: con PASS, el Orquestador registra la tarea en [`docs/AGENT_LOG.md`](docs/AGENT_LOG.md) (vueltas y
   fallos de cada una), actualiza [`docs/PENDIENTES.md`](docs/PENDIENTES.md) con lo detectado, marca la tarea en
   [`docs/REFACTOR_PLAN.md`](docs/REFACTOR_PLAN.md), hace commit `tipo(ámbito): descripción` con
   `Develop ⇄ Testing: N vuelta(s)` en el cuerpo y lo sube a GitHub. El historial queda público tarea a tarea.

Reglas de trabajo para los agentes: sin credenciales ni logins reales, base de datos solo en lectura (o dentro
de transacciones que se deshacen), migraciones solo con permiso del humano, ningún email real (los envíos se
prueban con el correo simulado) y los subagentes nunca hacen commit.

### Directrices (D-xx)

Las 30 directrices (numeradas de D-01 a D-37) están en [`.claude/agents/testing.md`](.claude/agents/testing.md#directrices-develop-tiene-que-cumplirlas)
y cubren:

- **Arquitectura** (D-01 … D-04): rutas finas, pods con barrel, mapper → ViewModel.
- **Datos y seguridad** (D-10 … D-17): RLS, sin service role, Zod en el servidor, admin comprobado en el servidor, migraciones, escapado, honeypot, sin N+1.
- **UX y accesibilidad** (D-20 … D-29): HTML semántico, errores accesibles, skeletons sin saltos, 375 px y 44 px, contraste y movimiento reducido, español, **Modern Web Guidance**, documentación actual (**Context7**), estrategia de renderizado, `next/image`.
- **Rendimiento** (D-36, D-37): invalidación de caché en cada escritura y librerías pesadas solo donde se usan.
- **Calidad** (D-30 … D-35): todo en verde, tests de la lógica pura, sin código muerto, e2e y ficheros de menos de 300 líneas.

### Skills y MCP

Develop y Testing usan estas skills de [`.claude/skills/`](.claude/skills/):

| Skill | Para qué |
|---|---|
| [`pods-architecture`](.claude/skills/pods-architecture/SKILL.md) | Dónde va cada fichero en `src/`. |
| [`spec-driven-development`](.claude/skills/spec-driven-development/SKILL.md) | Spec → tests → código. |
| [`nextjs-rendering-strategy`](.claude/skills/nextjs-rendering-strategy/SKILL.md) | Estática, PPR, caché o dinámica por ruta. |
| [`supabase-best-practices`](.claude/skills/supabase-best-practices/SKILL.md) | Reglas propias de BD, RLS y Auth. |
| [`ux-loading-and-motion`](.claude/skills/ux-loading-and-motion/SKILL.md) | Skeletons, estabilidad visual y animaciones. |
| [`tailwind-shadcn`](.claude/skills/tailwind-shadcn/SKILL.md) | Tokens, componentes y dark mode. |
| [`context7-docs`](.claude/skills/context7-docs/SKILL.md) | Consultar la documentación actual con el MCP Context7. |
| [`modern-web-guidance`](.claude/skills/modern-web-guidance/SKILL.md) | Guía oficial de Google Chrome para HTML, CSS y JS de cliente. |
| [`supabase`](.claude/skills/supabase/SKILL.md), [`supabase-postgres-best-practices`](.claude/skills/supabase-postgres-best-practices/SKILL.md) | Skills oficiales de Supabase. |
| [`next-bundle-optimizer`](.claude/skills/next-bundle-optimizer/SKILL.md), [`next-dev-loop`](.claude/skills/next-dev-loop/SKILL.md), [`next-cache-components-adoption`](.claude/skills/next-cache-components-adoption/SKILL.md), [`next-cache-components-optimizer`](.claude/skills/next-cache-components-optimizer/SKILL.md) | Skills oficiales de Next.js. |

Las skills externas se instalan con `npx skills add … --copy` y su versión queda fijada en `skills-lock.json`.
El MCP **Context7** está declarado en [`.mcp.json`](.mcp.json).

---

## Estado del refactor

| Fase | Tareas | Estado |
|---|---|---|
| 0 · Infraestructura del equipo de agentes | T-00 | ✅ |
| 1 · Actualizar la plataforma (Next 16, Tailwind 4, shadcn) | T-01 … T-04 | ✅ |
| 2 · Reestructurar en pods | T-05 … T-12 | ✅ |
| 3 · Datos y Supabase (migraciones, RLS, Server Actions, auth) | T-13 … T-17 | ✅ |
| 4 · Renderizado y caché con Next 16 | T-18 … T-20 | ✅ |
| 5 · React 19 y UX | T-21 ✅ · T-22 (transiciones, accesibilidad, imágenes) · T-23 (SEO) | En curso |
| 6 · IA y seguridad | T-24 (chatbot con RAG seguro) · T-25 (escapado, honeypot, límites) | Pendiente |
| 7 · Tests y cierre | T-26 (Playwright e2e) | Pendiente |

El detalle de cada tarea, con sus vueltas Develop ⇄ Testing y los fallos encontrados, está en
[`docs/AGENT_LOG.md`](docs/AGENT_LOG.md). Lo que falta por arreglar o decidir está en
[`docs/PENDIENTES.md`](docs/PENDIENTES.md).
