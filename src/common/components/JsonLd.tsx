/**
 * Datos estructurados de schema.org (AC-37). `<` se escapa para que un texto de la base de datos no pueda cerrar el
 * `<script>` (guía de JSON-LD de Next.js); las propiedades `undefined` no se escriben.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  const json = JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
