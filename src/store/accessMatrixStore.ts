import { create } from "zustand";
import type { AccessMatrices } from "@/constants/accessMatrix";
import type { Role } from "@/types/auth";

interface AccessMatrixState {
  byRole: AccessMatrices;
  setMatrix: (role: Role, matrix: string[]) => void;
  setMany: (next: AccessMatrices) => void;
}

/** Published role grids. Empty until a super admin saves one, or /me returns one. */
export const useAccessMatrixStore = create<AccessMatrixState>((set) => ({
  byRole: {},
  setMatrix: (role, matrix) => set((state) => ({ byRole: { ...state.byRole, [role]: matrix } })),
  setMany: (next) => set({ byRole: { ...next } }),
}));
