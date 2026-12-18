import type { Badge } from "@/types/common";

export type VideoPlayMode = "autoplay" | "click" | "hover";

export interface VideoPlayback {
  mode: VideoPlayMode;
  muted: boolean;
  loop: boolean;
  controls: boolean;
  playsInline: boolean;
}

export const PLAYBACK_DEFAULTS: Record<VideoPlayMode, VideoPlayback> = {
  autoplay: { mode: "autoplay", muted: true, loop: true, controls: false, playsInline: true },
  click: { mode: "click", muted: false, loop: false, controls: true, playsInline: true },
  hover: { mode: "hover", muted: true, loop: true, controls: false, playsInline: true },
};

export const VIDEO_FORMATS = new Set(["MP4", "WEBM", "MOV", "M4V", "OGV"]);

export function isVideoFormat(format: string): boolean {
  return VIDEO_FORMATS.has(format);
}

export interface MediaAsset {
  id: string;
  filename: string;
  format: string;
  dimensions: string;
  usedIn: string;
  uploadedBy: string;
  size: string;
  updated: string;
  status: Badge;
  imageUrl?: string;
  /** Which "cms-media" tabs (besides "All assets") this file appears under in the approved design. */
  categories: string[];
  /** Number of records (banners, products, categories, home blocks) that reference this file. */
  usageCount?: number;
  /** How a video should play on the storefront. Images leave this unset. */
  playback?: VideoPlayback;
}
