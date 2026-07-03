import "server-only";

import { auth } from "@/lib/auth/auth";
import { extractErrorCode } from "@/lib/errors/extract-error-code";

interface GetTwoFactorBackupCodesProps {
  userId: string;
}

const getTwoFactorBackupCodes = async ({ userId }: GetTwoFactorBackupCodesProps) => {
  try {
    const response = await auth.api.viewBackupCodes({
      body: {
        userId,
      },
    });

    return {
      backupCodes: response.backupCodes,
      error: null,
    };
  } catch (error: unknown) {
    return {
      backupCodes: [],
      error: extractErrorCode(error),
    };
  }
};

export { getTwoFactorBackupCodes };
