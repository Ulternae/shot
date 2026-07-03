import "server-only";

import { prisma } from "@/lib/db/prisma";

interface GetUserSecurityStateParams {
  userId: string;
}

const getUserSecurityState = async ({ userId }: GetUserSecurityStateParams) => {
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

export { getUserSecurityState };
