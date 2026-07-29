import "server-only";

import type { Prisma } from "@prisma/client";
import { MAX_CAPTURE_PARTICIPANTS } from "../schemas/capture-participant.schema";

const resolveCaptureParticipantUserIds = async ({
  authorUserId,
  organizationId,
  participantUserIds,
  tx,
}: {
  authorUserId: string;
  organizationId: string;
  participantUserIds: string[];
  tx: Pick<Prisma.TransactionClient, "member">;
}) => {
  const candidateIds = [...new Set(participantUserIds.filter((userId) => userId && userId !== authorUserId))].slice(
    0,
    MAX_CAPTURE_PARTICIPANTS - 1,
  );
  const memberships = await tx.member.findMany({
    where: {
      organizationId,
      userId: {
        in: candidateIds,
      },
    },
    select: {
      userId: true,
    },
  });
  const validMemberIds = new Set(memberships.map((membership) => membership.userId));

  return [authorUserId, ...candidateIds.filter((userId) => validMemberIds.has(userId))];
};

export { resolveCaptureParticipantUserIds };
