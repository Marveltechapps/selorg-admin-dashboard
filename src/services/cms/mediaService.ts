import type { MediaAsset } from "@/types/mediaAsset";

export interface MediaEditInput {
  title: string;
  currentUrl?: string;
}

export interface MediaReplaceInput {
  imageUrl: string;
  currentUrl?: string;
}

export interface MediaService {
  list(): Promise<MediaAsset[]>;
  archive(id: string): Promise<MediaAsset>;
  update(id: string, input: MediaEditInput): Promise<MediaAsset>;
  replace(id: string, input: MediaReplaceInput): Promise<MediaAsset>;
  remove(id: string, currentUrl?: string): Promise<void>;
}
