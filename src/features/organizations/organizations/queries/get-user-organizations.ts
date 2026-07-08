import "server-only";

import { headers } from "next/headers";
import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

type UserOrganization = {
  id: string;
  name: string;
  slug: string;
  role: string;
  createdAt: Date;
  membersCount: number;
};

type UserOrganizationsOverview = {
  activeOrganizationId?: null | string;
  organizations: UserOrganization[];
};

const getUserOrganizations = async (): Promise<UserOrganizationsOverview> => {
  const locale = await getLocale();

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect({ href: "/login", locale });
    throw new Error("Unauthenticated");
  }

  const memberships = await prisma.member.findMany({
    where: {
      userId: session.user.id,
    },
    orderBy: {
      createdAt: "asc",
    },
    select: {
      role: true,
      organization: {
        select: {
          id: true,
          name: true,
          slug: true,
          createdAt: true,
          _count: {
            select: {
              members: true,
            },
          },
        },
      },
    },
  });

  return {
    activeOrganizationId: session.session.activeOrganizationId,
    organizations: memberships.map((membership) => ({
      id: membership.organization.id,
      name: membership.organization.name,
      slug: membership.organization.slug,
      role: membership.role,
      createdAt: membership.organization.createdAt,
      membersCount: membership.organization._count.members,
    })),
  };

};

export { getUserOrganizations };
export type { UserOrganization, UserOrganizationsOverview };
