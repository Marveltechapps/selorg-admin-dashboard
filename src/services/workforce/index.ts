import { realDirectoryService } from "@/services/workforce/directoryService.real";
import type { DirectoryService } from "@/services/workforce/directoryService";
import { realEarningsService } from "@/services/workforce/earningsService.real";
import type { EarningsService } from "@/services/workforce/earningsService";
import { realPayoutsService } from "@/services/workforce/payoutsService.real";
import type { PayoutsService } from "@/services/workforce/payoutsService";
import { realShiftsService } from "@/services/workforce/shiftsService.real";
import type { ShiftsService } from "@/services/workforce/shiftsService";
import { realRosterService } from "@/services/workforce/rosterService.real";
import type { RosterService } from "@/services/workforce/rosterService";

export const directoryService: DirectoryService = realDirectoryService;
export const earningsService: EarningsService = realEarningsService;
export const payoutsService: PayoutsService = realPayoutsService;
export const shiftsService: ShiftsService = realShiftsService;
export const rosterService: RosterService = realRosterService;
