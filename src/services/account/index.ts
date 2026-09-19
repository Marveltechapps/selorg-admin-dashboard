import { realNotificationPrefsService } from "@/services/account/notificationPrefsService.real";
import type { NotificationPrefsService } from "@/services/account/notificationPrefsService";

export const notificationPrefsService: NotificationPrefsService = realNotificationPrefsService;
