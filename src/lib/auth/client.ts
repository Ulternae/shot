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
    twoFactorClient({
      twoFactorPage: "/2fa",
    }),
  ],
});

type Session = typeof authClient.$Infer.Session;
type User = Session["user"];

export { authClient };
export type { Session, User };
