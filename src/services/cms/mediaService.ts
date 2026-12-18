import type { MediaAsset, VideoPlayback } from "@/types/mediaAsset";

export interface MediaEditInput {
  title: string;
  currentUrl?: string;
  playback?: VideoPlayback;
}

export interface MediaReplaceInput {
  imageUrl: string;
  currentUrl?: string;
}

export interface MediaUploadInput {
  file: File;
  title?: string;
  playback?: VideoPlayback;
}

export interface MediaService {
  list(): Promise<MediaAsset[]>;
  archive(id: string): Promise<MediaAsset>;
  /** Stores a file and returns its URL without adding a second library entry. */
  store(file: File): Promise<string>;
  upload(input: MediaUploadInput): Promise<MediaAsset>;
  update(id: string, input: MediaEditInput): Promise<MediaAsset>;
  replace(id: string, input: MediaReplaceInput): Promise<MediaAsset>;
  remove(id: string, currentUrl?: string): Promise<void>;
}
