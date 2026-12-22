// JS de primera carga por ruta a partir de un snapshot del analizador de Next (docs/BUNDLE.md).
// Uso: pnpm exec next analyze export --snapshot '<nombre>' | node scripts/bundle-firstload.mjs [top]
// Por ruta: unión de las salidas [client-fs]/*.js de los grupos bootstrap y render_dependent; suma los registros
// `part` de esas salidas (size = descomprimido, compressed_size = comprimido atribuido, no transferencia real).
import { createInterface } from "node:readline";

const TOP = Number(process.argv[2] ?? 6);
const ROUTES = [
  "/", "/coches-segunda-mano", "/coches-segunda-mano/[slug]", "/contacto", "/gestion-de-venta", "/renting",
  "/cargadores", "/sign-in", "/_not-found", "/dashboard", "/dashboard/vehiculos",
];

const files = new Map(); // ruta -> Set de salidas
const parts = new Map(); // "ruta|salida" -> [{ source, size, gz }]

for await (const line of createInterface({ input: process.stdin })) {
  if (!line) continue;
  const r = JSON.parse(line);
  if (r.type === "group" && (r.kind === "bootstrap" || r.kind === "render_dependent")) {
    const set = files.get(r.route) ?? new Set();
    for (const f of r.outputs) if (f.startsWith("[client-fs]/") && f.endsWith(".js")) set.add(f);
    files.set(r.route, set);
  } else if (r.type === "part" && r.filename.startsWith("[client-fs]/")) {
    const key = `${r.route}|${r.filename}`;
    const list = parts.get(key) ?? [];
    list.push({ source: r.source_path, size: r.size, gz: r.compressed_size });
    parts.set(key, list);
  }
}

function pkg(path) {
  const mod = path.match(/node_modules\/(?:\.pnpm\/[^/]+\/node_modules\/)?((?:@[^/]+\/)?[^/]+)/);
  if (mod) return mod[1];
  const src = path.match(/^\[project\]\/src\/((?:pods|common|core|layouts|app)\/[^/]+)/);
  return src ? src[1] : path;
}

const kib = (n) => (n / 1024).toFixed(1);
console.log("| Ruta | Chunks | Descomprimido | Comprimido atribuido | Paquetes más pesados (desc./comp.) |");
console.log("|---|---:|---:|---:|---|");
for (const route of ROUTES) {
  const outputs = files.get(route) ?? new Set();
  let raw = 0;
  let gz = 0;
  const byPkg = new Map();
  for (const f of outputs) {
    for (const p of parts.get(`${route}|${f}`) ?? []) {
      raw += p.size;
      gz += p.gz;
      const acc = byPkg.get(pkg(p.source)) ?? { size: 0, gz: 0 };
      acc.size += p.size;
      acc.gz += p.gz;
      byPkg.set(pkg(p.source), acc);
    }
  }
  const top = [...byPkg]
    .sort((a, b) => b[1].gz - a[1].gz)
    .slice(0, TOP)
    .map(([name, v]) => `${name} ${kib(v.size)}/${kib(v.gz)}`)
    .join(", ");
  console.log(`| \`${route}\` | ${outputs.size} | ${kib(raw)} | ${kib(gz)} | ${top} |`);
}
