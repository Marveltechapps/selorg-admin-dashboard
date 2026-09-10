import { mockRolesService } from "./rolesService.mock";
import { realRolesService } from "./rolesService.real";
import type { RolesService } from "./rolesService";

const USE_MOCKS = import.meta.env["VITE_USE_MOCKS"] === "true";

export const rolesService: RolesService = USE_MOCKS ? mockRolesService : realRolesService;
