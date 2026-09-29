import type { Badge } from "@/types/common";

export interface HomeSlide {
  id: string;
  title: string;
  imageUrl: string;
  link?: string;
}

export interface HomeSection {
  id: string;
  section: string;
  component: string;
  boundContent: string;
  surface: "Customer app home" | "Web app home" | "Customer app + Web";
  author: string;
  order: number;
  updated: string;
  status: Badge;
  key?: string;
  imageUrl?: string;
  text?: string;
  link?: string;
  layout?: "hero" | "strip" | "scroll" | "grid" | "";
  slides?: HomeSlide[];
}

export interface HomeBuilderInput {
  component: string;
  title?: string;
  imageUrl?: string;
  imageUrls?: string[];
  layout?: "hero" | "strip" | "scroll" | "grid";
  link?: string;
  text?: string;
  collectionId?: string;
}

export interface HomeCollectionOption {
  id: string;
  name: string;
}
