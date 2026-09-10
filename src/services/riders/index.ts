import { mockRidersService } from "./ridersService.mock";
import { realRidersService } from "./ridersService.real";
import type { RidersService } from "./ridersService";

const USE_MOCKS = import.meta.env["VITE_USE_MOCKS"] === "true";

export const ridersService: RidersService = USE_MOCKS ? mockRidersService : realRidersService;
