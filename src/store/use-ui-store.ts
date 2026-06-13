import { create } from "zustand";
import type { Role } from "@/types/domain";

type UiState = {
  activeRole: Role;
  sidebarOpen: boolean;
  setActiveRole: (role: Role) => void;
  setSidebarOpen: (open: boolean) => void;
};

export const useUiStore = create<UiState>((set) => ({
  activeRole: "patient",
  sidebarOpen: false,
  setActiveRole: (activeRole) => set({ activeRole }),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
}));
