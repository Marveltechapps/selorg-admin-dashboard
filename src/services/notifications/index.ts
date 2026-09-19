import { realNotificationService } from "@/services/notifications/notificationService.real";
import type { NotificationService } from "@/services/notifications/notificationService";

export const notificationService: NotificationService = realNotificationService;
