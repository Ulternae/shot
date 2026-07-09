"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ConfirmIdentityFlow } from "../confirm-identity-flow";

interface ConfirmIdentityDialogProps {
  description: string;
  onConfirmed: () => void;
  title: string;
  trigger: ReactNode;
  userEmail: string;
}

const ConfirmIdentityDialog = ({
  description,
  onConfirmed,
  title,
  trigger,
  userEmail,
}: ConfirmIdentityDialogProps) => {
  const [open, setOpen] = useState(false);

  const handleConfirmed = () => {
    setOpen(false);
    onConfirmed();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader className="sr-only">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <ConfirmIdentityFlow
          userEmail={userEmail}
          onConfirmed={handleConfirmed}
        />
      </DialogContent>
    </Dialog>
  );
};

export { ConfirmIdentityDialog };
