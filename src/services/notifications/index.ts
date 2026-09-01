import { mockNotificationService } from "@/services/notifications/notificationService.mock";
import { realNotificationService } from "@/services/notifications/notificationService.real";
import type { NotificationService } from "@/services/notifications/notificationService";

const USE_MOCKS = import.meta.env["VITE_USE_MOCKS"] !== "false";

export const notificationService: NotificationService = USE_MOCKS ? mockNotificationService : realNotificationService;
