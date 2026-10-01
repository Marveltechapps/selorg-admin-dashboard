import { realRolesService } from "./rolesService.real";
import type { RolesService } from "./rolesService";

export const rolesService: RolesService = realRolesService;
export type { RbacCatalog, RbacModule, RbacRole, RolesService } from "./rolesService";
