import type { HomeBuilderInput, HomeCollectionOption, HomeSection } from "@/types/homeSection";

export interface HomeSectionService {
  list(): Promise<HomeSection[]>;
  setEnabled(id: string, enabled: boolean): Promise<HomeSection>;
  move(id: string, direction: "up" | "down"): Promise<HomeSection[]>;
  create(input: HomeBuilderInput): Promise<HomeSection>;
  update(id: string, input: HomeBuilderInput): Promise<HomeSection>;
  remove(id: string): Promise<void>;
  removeSlide(sectionId: string, bannerId: string): Promise<HomeSection>;
  uploadImage(file: File): Promise<string>;
  collections(): Promise<HomeCollectionOption[]>;
}
