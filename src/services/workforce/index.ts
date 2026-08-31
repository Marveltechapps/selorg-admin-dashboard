import { mockDirectoryService } from "@/services/workforce/directoryService.mock";
import type { DirectoryService } from "@/services/workforce/directoryService";
import { mockEarningsService } from "@/services/workforce/earningsService.mock";
import type { EarningsService } from "@/services/workforce/earningsService";
import { mockPayoutsService } from "@/services/workforce/payoutsService.mock";
import type { PayoutsService } from "@/services/workforce/payoutsService";
import { mockShiftsService } from "@/services/workforce/shiftsService.mock";
import type { ShiftsService } from "@/services/workforce/shiftsService";
import { mockRosterService } from "@/services/workforce/rosterService.mock";
import type { RosterService } from "@/services/workforce/rosterService";

export const directoryService: DirectoryService = mockDirectoryService;
export const earningsService: EarningsService = mockEarningsService;
export const payoutsService: PayoutsService = mockPayoutsService;
export const shiftsService: ShiftsService = mockShiftsService;
export const rosterService: RosterService = mockRosterService;
