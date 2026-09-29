import { api } from "@/lib/apiClient";
import type { NotificationPrefKey, NotificationPrefs } from "@/types/account";
import { NOTIFICATION_PREF_ITEMS } from "@/types/account";
import type { NotificationPrefsService } from "./notificationPrefsService";

const PREF_KEY = "admin.notification-prefs";

function emptyPrefs(): NotificationPrefs {
  return Object.fromEntries(NOTIFICATION_PREF_ITEMS.map((item) => [item.key, false])) as NotificationPrefs;
}

function readPrefs(value: unknown): NotificationPrefs {
  const prefs = emptyPrefs();
  if (!value || typeof value !== "object") return prefs;
  for (const item of NOTIFICATION_PREF_ITEMS) {
    const raw = (value as Record<string, unknown>)[item.key];
    if (typeof raw === "boolean") prefs[item.key as NotificationPrefKey] = raw;
  }
  return prefs;
}

export const realNotificationPrefsService: NotificationPrefsService = {
  async get(): Promise<NotificationPrefs> {
    try {
      const doc = await api.get<{ value?: unknown }>(`/api/v1/admin/platform-config/${PREF_KEY}`);
      return readPrefs(doc?.value ?? doc);
    } catch (err) {
      const message = err instanceof Error ? err.message : "";
      if (/not found/i.test(message)) return emptyPrefs();
      throw err;
    }
  },

  async update(prefs: NotificationPrefs): Promise<NotificationPrefs> {
    const doc = await api.put<{ value?: unknown }>(`/api/v1/admin/platform-config/${PREF_KEY}`, {
      value: prefs,
      valueType: "json",
      description: "Admin dashboard notification preferences",
    });
    return readPrefs(doc?.value ?? prefs);
  },
};
