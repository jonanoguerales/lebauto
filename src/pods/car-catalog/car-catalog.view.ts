// Vista del listado en escritorio (desde 1024 px), sin store global: lista por defecto y el usuario puede cambiarla
// con el conmutador. Por debajo de 1024 px el listado es siempre cuadrícula y lo decide el CSS (CatalogCarCard), así
// que el primer HTML ya sale con la forma correcta en cualquier ancho. La elección dura mientras se está en el
// catálogo (no se guarda entre visitas, como antes).
export type CatalogView = "list" | "grid";
