import { mockGrnService } from "@/services/warehouse/grnService.mock";
import type { GrnService } from "@/services/warehouse/grnService";
import { mockPutawayService } from "@/services/warehouse/putawayService.mock";
import type { PutawayService } from "@/services/warehouse/putawayService";
import { mockTransferService } from "@/services/warehouse/transferService.mock";
import type { TransferService } from "@/services/warehouse/transferService";

export const grnService: GrnService = mockGrnService;
export const putawayService: PutawayService = mockPutawayService;
export const transferService: TransferService = mockTransferService;
