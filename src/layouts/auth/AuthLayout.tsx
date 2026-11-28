// Marco de las páginas de acceso: contenido centrado y el único `<main>` de la página.
export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex flex-col gap-12 items-center justify-center h-[calc(100vh-24.8125rem)] ">
      {children}
    </main>
  );
}
