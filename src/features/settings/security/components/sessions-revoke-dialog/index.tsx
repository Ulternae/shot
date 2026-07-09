"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useRouter } from "@/i18n/navigation";
import { authClient } from "@/lib/auth/client";
import { extractErrorCode } from "@/lib/errors/extract-error-code";

interface SessionsRevokeDialogProps {
  onRevoked?: () => void;
}

const SessionsRevokeDialog = ({ onRevoked }: SessionsRevokeDialogProps) => {
  const t = useTranslations("settings.security.sessions");
  const common = useTranslations("common.actions");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [includeCurrentDevice, setIncludeCurrentDevice] = useState(false);
  const [isPending, setIsPending] = useState(false);

  const handleConfirm = async () => {
    setIsPending(true);

    try {
      const response = includeCurrentDevice
        ? await authClient.revokeSessions()
        : await authClient.revokeOtherSessions();

      if (response.error) {
        toast.error(t("revoke_error"), {
          description: extractErrorCode(response.error),
        });
        return;
      }

      toast.success(includeCurrentDevice ? t("revoke_current_success") : t("revoke_sessions_success"));
      setOpen(false);

      if (includeCurrentDevice) {
        router.replace("/login");
        return;
      }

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
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="outline" size="sm">
          {t("revoke_all")}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="gap-4" >
        <AlertDialogHeader>
          <AlertDialogTitle >
            {t("revoke_others_title")}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {t("revoke_others_description")}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <section className="flex items-center justify-between gap-4 rounded-xl border border-border bg-muted/20 px-4 py-3">
          <label htmlFor="includeCurrentDevice" className="min-w-0">
            <span className="block text-sm font-medium text-muted-foreground">{t("include_current_device")}</span>
            <span className="text-xs block leading-none text-muted-foreground">
              {t("include_current_device_description")}
            </span>
          </label>
          <Switch
            id="includeCurrentDevice"
            disabled={isPending}
            checked={includeCurrentDevice}
            onCheckedChange={setIncludeCurrentDevice}
          />
        </section>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>
            {common("cancel")}
          </AlertDialogCancel>
          <Button type="button" disabled={isPending} onClick={handleConfirm}>
            {isPending ? common("loading") : common("confirm")}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export { SessionsRevokeDialog };
