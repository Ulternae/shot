"use client";

import { createAuthClient } from "better-auth/react";
import {
  organizationClient,
  twoFactorClient,
} from "better-auth/client/plugins";
import { ac, organizationRoles } from "./permissions";

const authClient = createAuthClient({
  plugins: [
    organizationClient({
      ac,
      roles: organizationRoles,
    }),
    twoFactorClient(),
  ],
});

type Session = typeof authClient.$Infer.Session;
type User = Session["user"];
type ListSessions = NonNullable<
  Awaited<ReturnType<typeof authClient.listSessions>>["data"]
>;

export { authClient };
export type { ListSessions, Session, User };
