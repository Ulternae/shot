import "server-only";

import { betterAuth } from "better-auth/minimal";
import type { BetterAuthOptions } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { customSession } from "better-auth/plugins";
import { organization } from "better-auth/plugins/organization";
import { twoFactor } from "better-auth/plugins/two-factor";
import { nextCookies } from "better-auth/next-js";

import { serverEnv } from "@/config/env.server";
import { authEmailService } from "@/emails/services/auth-email.service";
import { prisma } from "@/lib/db/prisma";
import { ac, organizationRoles } from "./permissions";

const UNKNOWN_COUNTRY = "UNKNOWN";

function getCountryFromHeaders(headers?: Headers | null) {
  const rawCountry = headers?.get("x-vercel-ip-country");

  if (!rawCountry) return UNKNOWN_COUNTRY;

  const country = rawCountry.trim().toUpperCase();

  return /^[A-Z]{2}$/.test(country) ? country : UNKNOWN_COUNTRY;
}

const options = {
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

  // Keep Better Auth's default in-memory rate-limit storage until the
  // `rateLimit` Prisma model and its production migration are available.
  // rateLimit: {
  //   storage: "database",
  // },

  // trustedOrigins: ["http://localhost:3000", "http://192.168.1.6:3000"],

  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
    // freshAge: 60 * 8, 
  
    additionalFields: {
      country: {
        type: "string",
        required: false,
        defaultValue: UNKNOWN_COUNTRY,
        input: false,
      },
    },
  },

  databaseHooks: {
    session: {
      create: {
        before: async (session, ctx) => {
          const country = getCountryFromHeaders(
            ctx?.headers ?? ctx?.request?.headers,
          );

          return {
            data: {
              ...session,
              country,
            },
          };
        },
      },
    },

    account: {
      create: {
        before: async (account) => {
          if (account.providerId === "credential") {
            return {
              data: {
                ...account,
                passwordUpdatedAt: new Date(),
              },
            };
          }

          return { data: account };
        },
      },

      update: {
        before: async (account) => {
          if (account.password) {
            return {
              data: {
                ...account,
                passwordUpdatedAt: new Date(),
              },
            };
          }

          return { data: account };
        },
      },
    },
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
} satisfies BetterAuthOptions;

const auth = betterAuth({
  ...options,

  plugins: [
    ...(options.plugins ?? []),

    customSession(
      async ({ user, session }) => {
        return {
          user,
          session: {
            ...session,
            country: session.country ?? UNKNOWN_COUNTRY,
          },
        };
      },
      options,
    ),

    nextCookies(),
  ],
});

export { auth };

export type Session = typeof auth.$Infer.Session;
export type ListSessions = Awaited<ReturnType<typeof auth.api.listSessions>>;
