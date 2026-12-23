/** «Etiqueta: valor» de los datos de la ficha. Sin valor (ausente o vacío) no se muestra nada (AC-9). */
export function InfoItem({ label, value }: { label: string; value?: string | 0 }) {
  if (!value) return null;

  return (
    <div>
      <span className="text-muted-foreground">{label}:</span>{" "}
      <span className="font-medium">{value}</span>
    </div>
  );
}
