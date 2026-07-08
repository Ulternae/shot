"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type {
  NotificationPreferences,
  NotificationTopic,
} from "@/lib/server/notifications/notification.types";
import { updateNotificationPreferenceAction } from "../../actions/update-notification-preference/update-notification-preference.server";

interface NotificationPreferencesFormProps {
  preferences: NotificationPreferences;
}

interface NotificationPreferenceItem {
  descriptionKey: "account_updates_description" | "security_alerts_description";
  labelKey: "account_updates" | "security_alerts";
  topic: NotificationTopic;
}

const NOTIFICATION_ITEMS = [
  {
    descriptionKey: "security_alerts_description",
    labelKey: "security_alerts",
    topic: "SECURITY_ALERTS",
  },
  {
    descriptionKey: "account_updates_description",
    labelKey: "account_updates",
    topic: "ACCOUNT_UPDATES",
  },
] satisfies NotificationPreferenceItem[];

const NotificationPreferencesForm = ({
  preferences,
}: NotificationPreferencesFormProps) => {
  const t = useTranslations("settings.general.notifications");
  const [preferencesState, setPreferencesState] = useState(preferences);
  const [isPending, startTransition] = useTransition();

  const handleCheckedChange = (topic: NotificationTopic, enabled: boolean) => {
    const previousValue = preferencesState[topic];

    setPreferencesState((current) => ({
      ...current,
      [topic]: enabled,
    }));

    startTransition(async () => {
      try {
        const result = await updateNotificationPreferenceAction({
          enabled,
          topic,
        });

        if (!result.success) {
          setPreferencesState((current) => ({
            ...current,
            [topic]: previousValue,
          }));
          toast.error(t("toast_error"));
          return;
        }

        toast.success(t("toast_success"));
      } catch {
        setPreferencesState((current) => ({
          ...current,
          [topic]: previousValue,
        }));
        toast.error(t("toast_error"));
      }
    });
  };

  return (
    <div className="grid gap-4">
      {NOTIFICATION_ITEMS.map((item) => {
        const id = `notification-${item.topic.toLowerCase()}`;

        return (
          <div
            key={item.topic}
            className="grid items-center gap-3 md:grid-cols-[minmax(0,1fr)_auto]"
          >
            <Label htmlFor={id} className="block min-w-0">
              <span className="block text-xs font-medium text-foreground">
                {t(item.labelKey)}
              </span>
              <span className="block text-xs/relaxed text-muted-foreground leading-tight">
                {t(item.descriptionKey)}
              </span>
            </Label>
            <Switch
              id={id}
              checked={preferencesState[item.topic]}
              disabled={isPending}
              size="sm"
              aria-label={t(item.labelKey)}
              onCheckedChange={(checked) => {
                handleCheckedChange(item.topic, checked);
              }}
            />
          </div>
        );
      })}
    </div>
  );
};

export { NotificationPreferencesForm };
