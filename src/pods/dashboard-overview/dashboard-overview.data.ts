import { Car, DollarSign, ShoppingCart, TrendingUp } from "lucide-react";
import type { DashboardOverviewVm } from "./dashboard-overview.vm";

// DATOS DE EJEMPLO. La portada del dashboard todavía no lee estadísticas de Supabase: hasta T-16 el pod no tiene
// api/ ni mapper. En T-16 (AC-28) este objeto se sustituye por una consulta real en api/ + un mapper que
// devuelvan el mismo DashboardOverviewVm, de modo que dashboard-overview.component.tsx y components/ no cambien.

export const sampleOverview: DashboardOverviewVm = {
  stats: [
    { id: "vehicles", title: "Total Vehículos", value: "142", change: "+5 desde el último mes", icon: Car },
    {
      id: "sales",
      title: "Ventas Mensuales",
      value: "24",
      change: "+12% respecto al mes anterior",
      icon: ShoppingCart,
    },
    { id: "revenue", title: "Ingresos", value: "€345,897", change: "+8.2% respecto al mes anterior", icon: DollarSign },
    {
      id: "inventory",
      title: "Valor Inventario",
      value: "€1,423,500",
      change: "+2.5% desde el último mes",
      icon: TrendingUp,
    },
  ],
  monthlySales: [
    { month: "Ene", ventas: 12 },
    { month: "Feb", ventas: 18 },
    { month: "Mar", ventas: 15 },
    { month: "Abr", ventas: 22 },
    { month: "May", ventas: 28 },
    { month: "Jun", ventas: 24 },
    { month: "Jul", ventas: 30 },
    { month: "Ago", ventas: 26 },
    { month: "Sep", ventas: 32 },
    { month: "Oct", ventas: 24 },
    { month: "Nov", ventas: 20 },
    { month: "Dic", ventas: 28 },
  ],
  vehicleTypes: [
    { name: "SUV", value: 45, color: "var(--chart-1)" },
    { name: "Berlina", value: 30, color: "var(--chart-2)" },
    { name: "Cabrio", value: 15, color: "var(--chart-3)" },
    { name: "Coupe", value: 5, color: "var(--chart-4)" },
    { name: "Otros", value: 5, color: "var(--chart-5)" },
  ],
  recentVehicles: [
    { id: "1", brand: "BMW", model: "X5", year: 2023, price: 85000, status: "Disponible", addedAt: "2023-12-15" },
    { id: "2", brand: "Mercedes", model: "Clase C", year: 2022, price: 65000, status: "Vendido", addedAt: "2023-11-28" },
    { id: "3", brand: "Audi", model: "Q7", year: 2023, price: 78000, status: "Reservado", addedAt: "2023-12-10" },
    { id: "4", brand: "Tesla", model: "Model 3", year: 2023, price: 55000, status: "Disponible", addedAt: "2023-12-05" },
    { id: "5", brand: "Porsche", model: "911", year: 2022, price: 120000, status: "Vendido", addedAt: "2023-11-20" },
  ],
};
