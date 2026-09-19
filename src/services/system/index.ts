import { realUsersService } from "@/services/system/usersService.real";
import type { UsersService } from "@/services/system/usersService";
import { realSettingsService } from "@/services/system/settingsService.real";
import type { SettingsService } from "@/services/system/settingsService";

export const usersService: UsersService = realUsersService;
export const settingsService: SettingsService = realSettingsService;
