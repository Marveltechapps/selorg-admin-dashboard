import type { HomeSection } from "@/types/homeSection";

export interface HomeSectionService {
  list(): Promise<HomeSection[]>;
  setEnabled(id: string, enabled: boolean): Promise<HomeSection>;
  move(id: string, direction: "up" | "down"): Promise<HomeSection[]>;
}
