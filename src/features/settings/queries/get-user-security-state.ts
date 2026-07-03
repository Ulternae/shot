import "server-only";

import { prisma } from "@/lib/db/prisma";

interface GetUserSecurityStateParams {
  userId: string;
}

interface UserSecurity {
  hasPassword: boolean;
  passwordUpdatedAt: Date | null;
}

const getUserSecurityState = async ({ userId }: GetUserSecurityStateParams): Promise<UserSecurity> => {
  const account = await prisma.account.findFirst({
    where: {
      userId,
      password: {
        not: null,
      },
    },
    select: {
      updatedAt: true,
    },
    orderBy: {
      updatedAt: "desc",
    },
  });

  return {
    hasPassword: Boolean(account),
    passwordUpdatedAt: account?.updatedAt ?? null,
  };
};

export { getUserSecurityState, type UserSecurity };
