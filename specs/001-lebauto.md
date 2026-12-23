# 001 — Lebauto (comportamiento a conservar en el refactor)
Estado: Aprobada (línea base del refactor a Next.js 16)

## Contexto
Lebauto es la web de un concesionario de coches de segunda mano y vehículos eléctricos. Esta spec describe lo que
la aplicación **hace hoy** (Next 15.2, junio de 2025) y debe seguir haciendo tras el refactor (`docs/REFACTOR_PLAN.md`),
más las correcciones que el plan ya decidió (marcadas con **[mejora]**). Toda tarea del refactor se verifica
contra estos criterios en las zonas que toque.

## Requisitos
- R1 Parte pública sin login: portada, catálogo, ficha de coche, cargadores, renting, vender tu coche, contacto.
- R2 Captación de clientes (leads) por formularios y por el chatbot guiado, que llegan por email al concesionario.
- R3 Administración privada (dashboard) para gestionar vehículos, imágenes, características y cargadores.
- R4 Interfaz en español, usable a 375 px y sin JavaScript en lo esencial **[mejora]**.

## Criterios de aceptación

### Portada (`/`)
- AC-1 La portada muestra el hero, marcas, categorías, la sección de vehículos eléctricos (hasta 8 coches reales
  del catálogo), la sección de cargadores (datos reales), calculadora de ahorro, renting, vender tu coche,
  testimonios, ubicaciones y ayudas. Los datos llegan en el HTML **[mejora: sin `useEffect`]**.
- AC-2 Desde la portada se navega al catálogo, a la ficha de un coche, a cargadores, renting, contacto y vender.

### Catálogo (`/coches-segunda-mano`)
- AC-3 Lista los coches disponibles en vista **cuadrícula o lista** (conmutador) y muestra «Se han encontrado N vehículo(s)».
- AC-4 Filtros: marca y modelo, carrocería (`bodyType`), combustible/motor (`fuel`), color, ubicación, precio
  (`minPrice`/`maxPrice`), año (`minYear`/`maxYear`), kilómetros (`minKm`/`maxKm`), puertas y plazas. Los filtros
  viven en la URL (enlace compartible) y el resultado coincide con lo filtrado. Varios valores de un filtro se
  combinan con O; filtros distintos, con Y.
- AC-5 Orden: más recientes (por defecto), precio ascendente, precio descendente, menos kilómetros
  **[mejora: el orden también en la URL y aplicado en el servidor]**.
- AC-6 Paginación del listado **[mejora: en el servidor con `range()`]**: 12 coches por página; el orden «más recientes»
  es fecha de alta descendente con desempate por `id` para que las páginas sean estables (decisión del humano, T-14).
- AC-7 Sin resultados → estado vacío con la opción de limpiar filtros.
- AC-8 Mientras se recarga el listado al cambiar un filtro se ve un skeleton con la forma de las tarjetas.
  **[mejora]** La primera carga envía el listado ya renderizado en el HTML: el catálogo se ve **sin JavaScript**
  (filtros en la URL, paginación con enlaces). El servidor espera a los datos en vez de mandar un skeleton en
  streaming; la consulta se cachea por filtros, orden y página para que la espera sea corta (decisión del humano, T-19).

### Ficha de coche (`/coches-segunda-mano/[slug]`)
- AC-9 Muestra galería de imágenes, datos principales (marca, modelo, año, km, combustible, precio…),
  características/equipamiento, dimensiones y prestaciones, ubicación (con mapa), simulador de financiación y
  formas de contacto.
  **[mejora]** El equipamiento se muestra agrupado por tipo, en un orden fijo guardado en la base de datos
  (`features.position`), no por orden alfabético (decisión del humano, T-14).
  **[mejora, T-22e1]** La galería se usa entera con ratón, teclado y pantalla táctil: «Expandir imagen» se ve
  siempre en dispositivos sin hover; las flechas del teclado cambian de imagen sin quitarle esa tecla a otros
  controles; el visor devuelve el foco a quien lo abrió. El plazo de financiación elegido se comunica también a los
  lectores de pantalla, y los enlaces que abren otra pestaña lo avisan.
  **[mejora, T-22g]** La ficha no inventa nada:
  - *Financiación (T-22g1)*: una sola TAE orientativa, 9,5 %, para 72, 84, 96 y 120 meses, definida en un único sitio.
    La cuota se calcula a partir de la TAE (tipo mensual = (1 + TAE)^(1/12) − 1) sobre el precio financiado; la cuota de
    la tarjeta de precio, la del simulador a 120 meses y la guardada en la base de datos (catálogo y portada)
    coinciden. Se dice que es orientativa y no una oferta. Referencia: tabla pública de un concesionario español
    (forzauto.com, 84/96/120 meses, 100 % financiado, consultada el 23-12-2026).
  - *Contacto (T-22g2)*: «Solicitar información» envía el lead como los demás formularios (AC-16, AC-17, AC-18) con el
    coche identificado; «Llamar», «Email», «Reservar cita» y «Quiero esta financiación» llevan a algo que funciona.
  - *Datos técnicos (T-22g3)*: medidas, peso, maletero, depósito, velocidad máxima, 0-100, consumo y CO2 salen de la
    base de datos y corresponden a la ficha publicada de esa versión, con el ciclo de homologación (WLTP, NEDC o
    EPA). El dato que falte no se muestra: nunca se estima ni se rellena.
  - *Dashboard (T-22g4)*: el administrador puede ver y editar esos datos técnicos en el formulario de vehículos.
    Un campo vacío se guarda sin dato (no como 0). La cuota mensual no se escribe a mano: se calcula al guardar con la
    misma fórmula que la ficha. Al guardar un coche que no es eléctrico ni híbrido enchufable se vacían
    autonomía, batería, tiempo de carga, carga rápida y conector (T-22g5).
- AC-10 Metadatos SEO propios (título y descripción del coche). Un slug inexistente devuelve la página 404 **con estado HTTP 404** **[mejora, T-19]**.

### Cargadores (`/cargadores`, `/cargadores/[slug]`)
- AC-11 Listado de cargadores con tarjeta (nombre, potencia kW, conector, precio, categoría home/community/business).
- AC-12 Ficha de cargador con descripción, características, eficiencia, dimensiones, peso, garantía y notas de
  compatibilidad; metadatos SEO; 404 si no existe (estado HTTP 404, **[mejora, T-19]**).

### Páginas de contenido
- AC-13 `/renting` muestra hero, ofertas destacadas, servicios incluidos, proceso, FAQ y llamada a la acción.
- AC-14 `/contacto` muestra el formulario de contacto, mapa y FAQ.
  **[mejora, T-22e3]** Las preguntas frecuentes de `/contacto` y `/renting` se abren y se leen también sin JavaScript;
  los encabezados de las páginas públicas van en orden y sin saltos; la potencia de los cargadores usa coma decimal («7,4 kW»).

### Formularios y leads
- AC-15 Vender tu coche (`/gestion-de-venta`): nombre (≥2), email válido, teléfono (≥5), marca, modelo, año,
  kilómetros, combustible y comentarios opcionales. Al enviarlo, el concesionario recibe un email con los datos y
  el usuario un email de confirmación; la página muestra un mensaje de éxito.
- AC-16 Contacto: nombre (≥2), apellidos (≥2), email válido, teléfono (≥9), mensaje (≥10). Mismo comportamiento
  de emails y mensaje de éxito.
- AC-17 Los errores de validación se muestran junto a cada campo, en español, y se validan también en el servidor.
- AC-18 **[mejora]** Los formularios funcionan sin JavaScript (también el caso de error), los datos del usuario
  van escapados en el HTML del email y hay honeypot + límite de envíos.
  **[mejora, T-22f2]** Si falla la red o el servidor al enviar un formulario o en el chatbot, la página no desaparece:
  se ve un aviso en español junto al formulario, lo escrito se conserva y se puede reintentar. Cualquier otro error
  inesperado muestra una página en español con «Reintentar» y un enlace al inicio, sin detalles internos.

### Chatbot guiado
- AC-19 Un botón flotante abre el chatbot en todas las páginas públicas. Ofrece los flujos: comprar coche,
  vender coche, renting, recomendación y soporte (FAQ, petición de llamada, email).
  **[mejora, T-22e2]** El chat se sigue con teclado y lector de pantalla: los mensajes nuevos se anuncian, el foco
  no se pierde al elegir una opción, los errores se asocian al campo y todos los controles miden al menos 44 px.
- AC-20 Los flujos que capturan datos (vender coche, valoración por teléfono, llamada de soporte, email de soporte)
  envían el lead por email igual que los formularios.
- AC-38 **[mejora]** Chatbot sin callejones: toda opción lleva a un paso que existe y ningún flujo acaba en error.
  - Renting pide nombre y teléfono, envía la petición de llamada y da las gracias. El email es opcional en las llamadas.
  - «Ver coches…», las búsquedas y las recomendaciones abren el catálogo con filtros válidos y el chat sigue disponible.
  - «Atrás» vuelve a la pregunta anterior, sin duplicar mensajes ni perder pasos.
  - Las respuestas frecuentes se encuentran con y sin tildes, y dicen lo mismo que la web (garantía de 3 años, horarios de las
    sedes). No hay respuestas simuladas.
  - Una petición no se envía dos veces, aunque se cierre y se reabra el chat; lo escrito sin enviar no se pierde al cerrarlo.
- AC-21 **[mejora]** Asistente con IA conectado al chat (decisión del humano, 23-12-2026):
  - En «Tengo una pregunta», lo que no resuelven las respuestas frecuentes lo contesta la IA, en streaming, con los coches
    que hay en la base de datos: siempre recibe la lista resumida del stock y, si la búsqueda semántica (RAG con pgvector)
    está disponible, el detalle de los coches más parecidos a la pregunta. Si esta falla, responde igualmente con la lista.
  - No inventa coches, precios ni condiciones; si no lo sabe, lo dice y ofrece contacto. Los coches citados enlazan a su ficha.
  - Avisa de que responde una IA y de que no se escriban datos personales.
  - `/api/chat` valida la entrada (longitud máxima), tiene límite de peticiones y de tiempo, y no devuelve errores internos.
    Si la IA no está disponible, el chat lo dice y ofrece email o llamada, como sin IA.
  - El texto indexado de un coche se actualiza al crearlo, editarlo o borrarlo, y al cambiar sus características.

### Autenticación y dashboard
- AC-22 `/sign-in` permite entrar con email y contraseña (Supabase Auth); con credenciales erróneas muestra un
  error en español sin revelar si el email existe. Con sesión, `/sign-in` redirige a `/dashboard`.
- AC-23 Sin sesión, cualquier ruta `/dashboard/**` redirige a `/sign-in`. **[mejora]** Además de la sesión se
  exige que el usuario sea administrador, comprobado en el servidor.
  *Nota (T-17, decisión del humano 2026-12-13):* no hay registro público ni recuperación de contraseña: las
  cuentas de admin se crean y se restablecen desde el panel de Supabase; las páginas y acciones de sign-up,
  forgot-password y reset-password se eliminan. Un usuario con sesión que **no** es admin ve en `/dashboard/**`
  una pantalla «Acceso denegado» (en español, sin datos del dashboard) con botón para cerrar sesión; nunca un bucle
  de redirecciones con `/sign-in`. Cualquier `redirect_to` solo admite rutas internas.
- AC-24 `/dashboard/vehiculos`: listar, crear, editar y borrar vehículos; gestionar sus imágenes (subir, borrar,
  ordenar/principal) y sus características. Al crear/editar se genera el slug y se actualiza el documento de
  embeddings del chatbot; al borrar se borra también su documento **[mejora: hoy queda huérfano]**.
- AC-25 `/dashboard/cargadores`: listar, crear, editar y borrar cargadores (validación de `chargerSchema`).
- AC-26 `/dashboard/caracteristicas`: listar, crear, editar y borrar características.
- AC-27 **[mejora]** Tras cualquier cambio en el dashboard, el catálogo, la ficha afectada y la portada muestran
  el dato nuevo (invalidación de caché por etiqueta).
- AC-28 **[mejora]** `/dashboard` muestra estadísticas reales (nº de vehículos, distribución por tipo/combustible,
  últimos vehículos) en lugar de datos de ejemplo.
  *Nota (decisión del humano, 2026-12-13):* no hay datos de ventas (ni tabla ni estado vendido/reservado), así que
  las tarjetas son **total de vehículos, altas este mes, valor del inventario (suma de precios) y precio medio**;
  el gráfico de barras es **altas por mes de los últimos 12 meses** (`created_at`, meses en `Europe/Madrid`); la
  distribución se muestra **por carrocería (`body_type`) y por combustible (`fuel`)**; los últimos vehículos
  muestran su `condition` (no un estado de venta inexistente) y enlazan a `/dashboard/vehiculos` (AC-33).
  Importes con el formato de euros del proyecto y fechas en es-ES. Sin coches: ceros y estados vacíos, sin errores.
- AC-29 Cerrar sesión desde el dashboard vuelve a `/sign-in`.

### Transversales
- AC-30 Navbar con menú móvil y footer en todas las páginas públicas.
- AC-31 Sin scroll horizontal a 375 px y sin bloquear el zoom.
- AC-36 **[mejora]** Accesibilidad: todo se puede usar con teclado; controles con nombre accesible y al menos 44 px de
  alto; al abrir un diálogo o menú modal lo de detrás no es alcanzable, Escape lo cierra y el foco vuelve a quien lo
  abrió (o a un elemento lógico si ya no existe); texto con contraste de 4,5:1 en claro y oscuro.
- AC-32 Imágenes optimizadas (`next/image`) desde el bucket de Supabase Storage.
- AC-34 **[mejora]** El catálogo filtra también por estado del vehículo (`condition`: Ocasión, Seminuevo, KM0…),
  con el parámetro `condition` en la URL (varios valores con coma, O dentro del filtro, Y con el resto). En la portada,
  las categorías «Km0» y «Ocasión» enlazan al catálogo filtrado por su estado.
- AC-37 **[mejora, T-23]** SEO:
  - Cada página pública tiene título y descripción propios, URL canónica e imagen social que existe. El catálogo filtrado u
    ordenado apunta como canónica al catálogo sin filtros; cada página de la paginación, a sí misma.
  - `/sitemap.xml` lista las páginas públicas y las fichas de coches y cargadores de la base de datos; `/robots.txt` lo
    anuncia y excluye `/dashboard` y `/api`. El login no se excluye ahí, para que los buscadores puedan leer su `noindex`;
    el dashboard también lo lleva.
  - Los datos estructurados (JSON-LD) solo dicen lo que la página enseña: sedes y teléfonos de la portada, sin direcciones,
    valoraciones ni perfiles sociales que no existan. La ficha de coche publica el coche con su precio al contado.
  - La dirección del sitio sale de `NEXT_PUBLIC_SITE_URL` (con `https://lebauto.vercel.app` como valor por defecto).
- AC-35 **[mejora]** La sección de ayudas de la portada no publica importes ni porcentajes concretos (cambian con la
  normativa): describe los tipos de ayuda de forma general y remite a contacto para el detalle.
- AC-33 **[mejora]** Ningún enlace interno lleva a una página inexistente (404): Tasación → `/gestion-de-venta`;
  Financiación y Garantía (footer y simulador de la ficha) → `/contacto`; «Me interesa» de las ofertas de renting (ya en
  `/renting`) → `/contacto`; vehículos recientes del dashboard → `/dashboard/vehiculos`. FAQ y enlaces legales se quitan hasta
  tener sus textos.

## Contratos
- **Tablas:** `cars`, `car_images`, `car_features`, `features`, `chargers`, `documentos` (pgvector) y la función
  `match_documentos`. **[mejora]** `admins` + `is_admin()`. Esquema versionado en `supabase/migrations/` (T-13).
- **Storage:** un bucket de imágenes de coches y cargadores.
- **Variables de entorno:** ver `.env.example`.
- **Servicios externos:** SMTP (nodemailer), Hugging Face (`sentence-transformers/all-MiniLM-L6-v2`), OpenRouter.

## Fuera de alcance
- Registro público de usuarios y recuperación de contraseña (hoy desactivados con carpetas `_`); se retoman solo
  si el humano lo pide.
- Cambiar de proveedor de IA.
