import { mockCatalogService } from "@/services/catalog/catalogService.mock";
import type { CatalogService } from "@/services/catalog/catalogService";
import { mockPromotionsService } from "@/services/catalog/promotionsService.mock";
import type { PromotionsService } from "@/services/catalog/promotionsService";

export const catalogService: CatalogService = mockCatalogService;
export const promotionsService: PromotionsService = mockPromotionsService;
