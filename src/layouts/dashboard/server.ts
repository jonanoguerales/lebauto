import "server-only";

// Entrada solo de servidor del marco del dashboard: la guarda lee la sesión con core/auth (server-only), así que no
// puede ir en index.ts, que también importan Client Components.
export { DashboardGate } from "./DashboardGate";
export { DashboardFrameSkeleton } from "./components/DashboardFrameSkeleton";
