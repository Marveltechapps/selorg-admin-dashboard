import { mockContentService } from "@/services/cms/contentService.mock";
import type { ContentService } from "@/services/cms/contentService";
import { mockHomeSectionService } from "@/services/cms/homeSectionService.mock";
import type { HomeSectionService } from "@/services/cms/homeSectionService";
import { mockMediaService } from "@/services/cms/mediaService.mock";
import type { MediaService } from "@/services/cms/mediaService";

export const contentService: ContentService = mockContentService;
export const homeSectionService: HomeSectionService = mockHomeSectionService;
export const mediaService: MediaService = mockMediaService;
