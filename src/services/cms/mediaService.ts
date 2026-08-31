import type { MediaAsset } from "@/types/mediaAsset";

export interface MediaService {
  list(): Promise<MediaAsset[]>;
  archive(id: string): Promise<MediaAsset>;
}
