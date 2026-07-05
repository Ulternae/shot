import "server-only";

import { prisma } from "@/lib/db/prisma";
import {
  NOTIFICATION_TOPIC,
  type NotificationPreferences,
  type NotificationTopic,
} from "./notification.types";

interface TopicPreferenceParams {
  topic: NotificationTopic;
  userId: string;
}

interface UpsertTopicPreferenceParams extends TopicPreferenceParams {
  enabled: boolean;
}

const DEFAULT_NOTIFICATION_PREFERENCES = {
  [NOTIFICATION_TOPIC.SECURITY_ALERTS]: true,
  [NOTIFICATION_TOPIC.ACCOUNT_UPDATES]: true,
} satisfies NotificationPreferences;

const getNotificationPreferences = async ({
  userId,
}: {
  userId: string;
}): Promise<NotificationPreferences> => {
  const preferences = await prisma.notificationPreference.findMany({
    where: { userId },
    select: {
      enabled: true,
      topic: true,
    },
  });

  return preferences.reduce<NotificationPreferences>(
    (acc, preference) => ({
      ...acc,
      [preference.topic]: preference.enabled,
    }),
    { ...DEFAULT_NOTIFICATION_PREFERENCES },
  );
};

const isTopicEnabled = async ({ topic, userId }: TopicPreferenceParams) => {
  const preference = await prisma.notificationPreference.findUnique({
    where: {
      userId_topic: {
        topic,
        userId,
      },
    },
    select: {
      enabled: true,
    },
  });

  return preference?.enabled ?? DEFAULT_NOTIFICATION_PREFERENCES[topic];
};

const upsertNotificationPreference = async ({
  enabled,
  topic,
  userId,
}: UpsertTopicPreferenceParams) => {
  await prisma.notificationPreference.upsert({
    where: {
      userId_topic: {
        topic,
        userId,
      },
    },
    update: {
      enabled,
    },
    create: {
      enabled,
      topic,
      userId,
    },
  });
};

export {
  DEFAULT_NOTIFICATION_PREFERENCES,
  getNotificationPreferences,
  isTopicEnabled,
  upsertNotificationPreference,
};
