"use client";

import { create } from "zustand";

// Solo la vista (lista o cuadrícula). Los filtros y el orden viven en la URL (useCatalogFilters).
type ViewType = "list" | "grid";

interface ViewState {
  view: ViewType;
  setView: (view: ViewType) => void;
}

export const useViewStore = create<ViewState>((set) => ({
  view: "list",
  setView: (view) => set({ view }),
}));
