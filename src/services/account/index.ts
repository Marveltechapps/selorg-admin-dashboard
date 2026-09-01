import { mockNotificationPrefsService } from "@/services/account/notificationPrefsService.mock";
import { realNotificationPrefsService } from "@/services/account/notificationPrefsService.real";
import type { NotificationPrefsService } from "@/services/account/notificationPrefsService";

const USE_MOCKS = import.meta.env["VITE_USE_MOCKS"] !== "false";

export const notificationPrefsService: NotificationPrefsService = USE_MOCKS ? mockNotificationPrefsService : realNotificationPrefsService;
