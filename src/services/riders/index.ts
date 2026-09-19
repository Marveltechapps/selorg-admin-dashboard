import { realRidersService } from "./ridersService.real";
import type { RidersService } from "./ridersService";

export const ridersService: RidersService = realRidersService;
