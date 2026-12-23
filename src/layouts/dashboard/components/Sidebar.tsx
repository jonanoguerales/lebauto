"use client"

import type { Route } from "next"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/common/helpers/cn"
import { useMediaQuery } from "@/common/hooks/useMediaQuery"
import { LayoutDashboard, Car, Menu, X, ListTodo, Zap } from "lucide-react" 
import { Button } from "@/common/components/ui/button"
import { useEffect, useEffectEvent, useRef, useState } from "react"

const navItems: { title: string; href: Route; icon: typeof LayoutDashboard }[] = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Vehículos",
    href: "/dashboard/vehiculos",
    icon: Car,
  },
  {
    title: "Características", 
    href: "/dashboard/caracteristicas",
    icon: ListTodo,
  },
  { 
    title: "Cargadores",
    href: "/dashboard/cargadores",
    icon: Zap,
  },
]

// `account` llega del servidor (AuthButton, Server Component con el email del usuario): al pasarlo como slot
// no se convierte en código de cliente aunque Sidebar sea una isla.
export function Sidebar({ account }: { account: React.ReactNode }) {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)

  // En escritorio el menú es una barra lateral fija: si la ventana se ensancha con él abierto, deja de ser modal.
  const isDesktop = useMediaQuery("(min-width: 48rem)")
  if (isDesktop && isOpen) setIsOpen(false)

  // El enlace pulsado se oculta con el menú: el foco vuelve al botón. En escritorio el botón no se ve y no hace nada.
  const closeMenu = () => {
    setIsOpen(false)
    toggleRef.current?.focus()
  }

  const toggleMenu = () => {
    setIsOpen(!isOpen)
    toggleRef.current?.focus() // Safari no enfoca un botón al pulsarlo.
  }

  const onEscape = useEffectEvent(closeMenu)

  // Abierto es modal (guía navigation-drawer, panel que también es barra lateral: no puede ser un <dialog>). El resto del
  // marco (enlace de salto y contenido) queda inerte y Escape lo cierra.
  useEffect(() => {
    if (!isOpen) return
    const menu = menuRef.current
    const behind = [...(menu?.parentElement?.children ?? [])].filter((element) => element !== menu)
    behind.forEach((element) => element.toggleAttribute("inert", true))
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onEscape()
    }
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      behind.forEach((element) => element.toggleAttribute("inert", false))
    }
  }, [isOpen])

  return (
    <div
      ref={menuRef}
      role={isOpen ? "dialog" : undefined}
      aria-modal={isOpen || undefined}
      aria-label={isOpen ? "Menú" : undefined}
    >
      <div className="fixed top-0 left-0 z-40 w-full bg-background md:hidden flex items-center justify-between p-4 border-b">
        <div className="font-bold text-xl">Lebauto</div>
        <Button
          ref={toggleRef}
          type="button"
          variant="ghost"
          size="icon"
          aria-label={isOpen ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={isOpen}
          aria-controls="dashboard-menu"
          onClick={toggleMenu}
        >
          {isOpen ? <X /> : <Menu />}
        </Button>
      </div>

      {/* Cerrado en móvil, `invisible` lo saca del tabulador y del lector de pantalla. `visibility` entra en la transición
          para que se vea hasta que termina de salir; sin movimiento, el cambio es inmediato. */}
      <div
        id="dashboard-menu"
        className={cn(
          "fixed inset-0 z-30 bg-background motion-safe:transition-[translate,visibility] motion-safe:duration-300 ease-in-out md:visible md:translate-x-0 md:static md:w-64 md:h-screen md:border-r",
          isOpen ? "translate-x-0" : "invisible -translate-x-full",
        )}
      >
        <div className="flex flex-col h-full pt-16 md:pt-0">
          <div className="p-6 border-b hidden md:block">
            <h2 className="font-bold text-2xl">Lebauto</h2>
          </div>

          <nav aria-label="Panel de administración" className="flex-1 py-6 px-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenu}
                className={cn(
                  "flex items-center gap-3 min-h-11 rounded-lg px-3 py-2 text-sm transition-colors",
                  pathname === item.href ? "bg-primary text-primary-foreground" : "hover:bg-muted",
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.title}
              </Link>
            ))}
          </nav>
          {account}
        </div>
      </div>
    </div>
  )
}