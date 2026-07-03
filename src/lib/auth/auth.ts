import "server-only";

import { betterAuth } from "better-auth/minimal";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { organization } from "better-auth/plugins/organization";
import { twoFactor } from "better-auth/plugins/two-factor";
import { serverEnv } from "@/config/env.server";
import { authEmailService } from "@/emails/services/auth-email.service";
import { prisma } from "@/lib/db/prisma";
import { ac, organizationRoles } from "./permissions";

const auth = betterAuth({
  appName: "Shot",
  baseURL: serverEnv.HOST,
  secret: serverEnv.BETTER_AUTH_SECRET,
  database: prismaAdapter(prisma, {
    provider: "sqlite",
  }),
  socialProviders: {
    google: {
      clientId: serverEnv.GOOGLE_CLIENT_ID,
      clientSecret: serverEnv.GOOGLE_CLIENT_SECRET,
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    expiresIn: 60 * 60 * 24,
    sendVerificationEmail: async ({ user, url }, req) => {
      await authEmailService.sendVerifyAccountEmail({ user, url, req });
    },
  },
  emailAndPassword: {
    enabled: true,
    sendResetPassword: async ({ user, url }, req) => {
      await authEmailService.sendResetPasswordEmail({ user, url, req });
    },
  },
  rateLimit: {
    storage: "database",
  },
  plugins: [
    organization({
      ac,
      roles: organizationRoles,
    }),
    twoFactor({
      issuer: "Shot",
      skipVerificationOnEnable: false,
    }),
  ],
});

export { auth };

export type ListSessions = Awaited<ReturnType<typeof auth.api.listSessions>>;