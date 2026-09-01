import { mockGrnService } from "@/services/warehouse/grnService.mock";
import { realGrnService } from "@/services/warehouse/grnService.real";
import type { GrnService } from "@/services/warehouse/grnService";
import { mockPutawayService } from "@/services/warehouse/putawayService.mock";
import { realPutawayService } from "@/services/warehouse/putawayService.real";
import type { PutawayService } from "@/services/warehouse/putawayService";
import { mockTransferService } from "@/services/warehouse/transferService.mock";
import { realTransferService } from "@/services/warehouse/transferService.real";
import type { TransferService } from "@/services/warehouse/transferService";

const USE_MOCKS = import.meta.env["VITE_USE_MOCKS"] !== "false";

export const grnService: GrnService = USE_MOCKS ? mockGrnService : realGrnService;
export const putawayService: PutawayService = USE_MOCKS ? mockPutawayService : realPutawayService;
export const transferService: TransferService = USE_MOCKS ? mockTransferService : realTransferService;
