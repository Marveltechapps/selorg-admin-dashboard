import { realCatalogService } from "@/services/catalog/catalogService.real";
import type { CatalogService } from "@/services/catalog/catalogService";
import { realPromotionsService } from "@/services/catalog/promotionsService.real";
import type { PromotionsService } from "@/services/catalog/promotionsService";

export const catalogService: CatalogService = realCatalogService;
export const promotionsService: PromotionsService = realPromotionsService;
