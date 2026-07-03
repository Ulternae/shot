import "server-only";

import { headers } from "next/headers";
import { auth } from "@/lib/auth/auth";

const FRESH_SESSION_MAX_AGE_MS = 5 * 60 * 1000;

const requireFreshSession = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return {
      isFresh: false,
      session: null,
    };
  }

  const createdAt = new Date(session.session.createdAt).getTime();
  const isFresh = Date.now() - createdAt <= FRESH_SESSION_MAX_AGE_MS;

  return {
    isFresh,
    session,
  };
};

export { FRESH_SESSION_MAX_AGE_MS, requireFreshSession };
