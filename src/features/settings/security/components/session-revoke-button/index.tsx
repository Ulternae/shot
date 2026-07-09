"use client";

import { useState } from "react";
import { CoreLock } from "@zcorvus/core-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/i18n/navigation";
import { authClient } from "@/lib/auth/client";
import { extractErrorCode } from "@/lib/errors/extract-error-code";

interface SessionRevokeButtonProps {
  onRevoked?: () => void;
  token: string;
}

const SessionRevokeButton = ({ onRevoked, token }: SessionRevokeButtonProps) => {
  const t = useTranslations("settings.security.sessions");
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  const handleRevoke = async () => {
    setIsPending(true);

    try {
      const { error } = await authClient.revokeSession({
        token,
      });

      if (error) {
        toast.error(t("revoke_error"), {
          description: extractErrorCode(error),
        });
        return;
      }

      toast.success(t("revoke_session_success"));
      onRevoked?.();
      router.refresh();
    } catch (error: unknown) {
      toast.error(t("revoke_error"), {
        description: extractErrorCode(error),
      });
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={isPending}
      onClick={handleRevoke}
    >
      <CoreLock aria-hidden="true" className="size-2.5" />
      {isPending ? t("revoking") : t("revoke")}
    </Button>
  );
};

export { SessionRevokeButton };
