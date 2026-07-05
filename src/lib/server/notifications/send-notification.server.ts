"use server"

import type { NotificationType } from "./notification.types";
import { NOTIFICATION_REGISTRY } from "./notification.registry";
import { isTopicEnabled } from "./notification-preferences.server";
import { getRequestFromHeaders } from "../request/request.server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth/auth";

interface SendNotificationParams {
  type: NotificationType;
  req?: Request;
}

interface SendNotificationResponse {
  send: boolean;
  reason?: string;
}

const sendNotification = async ({
  type,
  req,
}: SendNotificationParams): Promise<SendNotificationResponse> => {
  const policy = NOTIFICATION_REGISTRY[type];

  if (!policy) {
    return { send: false, reason: "UNKNOWN_TYPE" };
  }

  const headersList = await headers();

  const session = await auth.api.getSession({
    headers: headersList,
  });

  if (!session) {
    return { send: false, reason: "UNAUTHORIZED" };
  }

  if (!policy.mandatory) {
    const enabled = await isTopicEnabled({
      topic: policy.topic,
      userId: session.user.id,
    });

    if (!enabled) {
      return { send: false, reason: "DISABLED_TOPIC" };
    }
  }

  const request = req ?? await getRequestFromHeaders({ pathname: "/" });

  await policy.send({ user: session.user, req: request });

  return { send: true };
};

export { sendNotification };
