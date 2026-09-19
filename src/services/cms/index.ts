import { realContentService } from "@/services/cms/contentService.real";
import type { ContentService } from "@/services/cms/contentService";
import { realHomeSectionService } from "@/services/cms/homeSectionService.real";
import type { HomeSectionService } from "@/services/cms/homeSectionService";
import { realMediaService } from "@/services/cms/mediaService.real";
import type { MediaService } from "@/services/cms/mediaService";

export const contentService: ContentService = realContentService;
export const homeSectionService: HomeSectionService = realHomeSectionService;
export const mediaService: MediaService = realMediaService;
