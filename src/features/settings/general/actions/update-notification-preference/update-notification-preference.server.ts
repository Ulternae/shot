"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth/auth";
import { upsertNotificationPreference } from "@/lib/server/notifications/notification-preferences.server";
import {
  NOTIFICATION_TOPIC,
  type NotificationTopic,
} from "@/lib/server/notifications/notification.types";

interface UpdateNotificationPreferenceParams {
  enabled: boolean;
  topic: NotificationTopic;
}

interface UpdateNotificationPreferenceResponse {
  reason?: "INVALID_TOPIC" | "UNAUTHORIZED";
  success: boolean;
}

const notificationTopics = new Set<string>(Object.values(NOTIFICATION_TOPIC));

const updateNotificationPreferenceAction = async ({
  enabled,
  topic,
}: UpdateNotificationPreferenceParams): Promise<UpdateNotificationPreferenceResponse> => {
  if (!notificationTopics.has(topic)) {
    return {
      reason: "INVALID_TOPIC",
      success: false,
    };
  }

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return {
      reason: "UNAUTHORIZED",
      success: false,
    };
  }

  await upsertNotificationPreference({
    enabled,
    topic,
    userId: session.user.id,
  });

  return { success: true };
};

export { updateNotificationPreferenceAction };
