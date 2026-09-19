import { realRolesService } from "./rolesService.real";
import type { RolesService } from "./rolesService";

export const rolesService: RolesService = realRolesService;
