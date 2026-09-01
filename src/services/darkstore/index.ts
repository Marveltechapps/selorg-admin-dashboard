import { mockPickingService } from "@/services/darkstore/pickingService.mock";
import { realPickingService } from "@/services/darkstore/pickingService.real";
import type { PickingService } from "@/services/darkstore/pickingService";
import { mockBagsService } from "@/services/darkstore/bagsService.mock";
import { realBagsService } from "@/services/darkstore/bagsService.real";
import type { BagsService } from "@/services/darkstore/bagsService";

const USE_MOCKS = import.meta.env["VITE_USE_MOCKS"] !== "false";

export const pickingService: PickingService = USE_MOCKS ? mockPickingService : realPickingService;
export const bagsService: BagsService = USE_MOCKS ? mockBagsService : realBagsService;
