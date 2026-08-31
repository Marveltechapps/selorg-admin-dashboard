import { mockUsersService } from "@/services/system/usersService.mock";
import type { UsersService } from "@/services/system/usersService";
import { mockSettingsService } from "@/services/system/settingsService.mock";
import type { SettingsService } from "@/services/system/settingsService";

export const usersService: UsersService = mockUsersService;
export const settingsService: SettingsService = mockSettingsService;
