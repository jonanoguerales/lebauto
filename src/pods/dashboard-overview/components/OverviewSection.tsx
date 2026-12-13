import { Card, CardContent, CardDescription, CardHeader } from "@/common/components/ui/card";

// Tarjeta de sección con su h2 (bajo el h1 de la página, D-20) y la descripción que la nombra.
export function OverviewSection({ id, title, description, children }: {
  id: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <section aria-labelledby={`${id}-title`}>
        <CardHeader>
          <h2 id={`${id}-title`} className="text-xl leading-none font-semibold tracking-tight">
            {title}
          </h2>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>{children}</CardContent>
      </section>
    </Card>
  );
}

export function EmptyChart({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex h-full items-center justify-center rounded-md border border-dashed p-4 text-center text-sm text-muted-foreground">
      {children}
    </p>
  );
}
