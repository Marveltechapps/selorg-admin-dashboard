import type { HomeBuilderInput, HomeCollectionOption, HomePublishState, HomeSection } from "@/types/homeSection";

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
  /** Last published version and whether the builder has edits customers can't see yet. */
  publishState(): Promise<HomePublishState>;
  /** Makes the builder's current sections the customer home. */
  publish(): Promise<HomePublishState>;
  /** Discards unpublished edits and restores the last published sections. */
  revert(): Promise<HomePublishState>;
}
