import { mockPickingService } from "@/services/darkstore/pickingService.mock";
import type { PickingService } from "@/services/darkstore/pickingService";
import { mockBagsService } from "@/services/darkstore/bagsService.mock";
import type { BagsService } from "@/services/darkstore/bagsService";

export const pickingService: PickingService = mockPickingService;
export const bagsService: BagsService = mockBagsService;
