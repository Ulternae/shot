"use client";

import { useTranslations } from "next-intl";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CaptureHistoryParticipant } from "@/features/capture/history/types/capture-history.types";

const ALL_MEMBERS_VALUE = "all";

interface CaptureHistoryMemberFilterProps {
  members: CaptureHistoryParticipant[];
  onChange: (memberId: null | string) => void;
  value: null | string;
}

const CaptureHistoryMemberFilter = ({
  members,
  onChange,
  value,
}: CaptureHistoryMemberFilterProps) => {
  const t = useTranslations("capture.history");

  return (
    <Select
      value={value ?? ALL_MEMBERS_VALUE}
      onValueChange={(nextValue) =>
        onChange(nextValue === ALL_MEMBERS_VALUE ? null : nextValue)
      }
    >
      <SelectTrigger
        className="h-8 min-w-48 max-w-64"
        aria-label={t("participant_filter")}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL_MEMBERS_VALUE}>
          {t("all_participants")}
        </SelectItem>
        {members.map((member) => (
          <SelectItem key={member.id} value={member.id}>
            {member.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export { CaptureHistoryMemberFilter };
