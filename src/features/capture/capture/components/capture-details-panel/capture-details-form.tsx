"use client";

import { CoreAngleDown, CoreTag, CoreXmark } from "@zcorvus/core-react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAppStore } from "@/store/app/app.provider";
import { useCaptureStore } from "../../store/capture.provider";
import { CaptureMetadataRow } from "../capture-metadata-row";
import { PREDEFINED_EVENTS } from "./constants";

const formatCoordinate = (value: number) => value.toFixed(6);

const CaptureDetailsForm = () => {
  const t = useTranslations("capture");
  const activeOrganization = useAppStore((state) => state.activeOrganization);
  const addEvent = useCaptureStore((state) => state.addEvent);
  const description = useCaptureStore((state) => state.description);
  const eventInput = useCaptureStore((state) => state.eventInput);
  const events = useCaptureStore((state) => state.events);
  const position = useCaptureStore((state) => state.position);
  const removeEvent = useCaptureStore((state) => state.removeEvent);
  const setDescription = useCaptureStore((state) => state.setDescription);
  const setEventInput = useCaptureStore((state) => state.setEventInput);

  return (
    <div className="flex h-full min-h-0 flex-col gap-6">
      <section className="flex flex-col h-full gap-3">
        <p className="text-xs/relaxed text-end text-muted-foreground">{t("details.description")}</p>

        <Textarea
          value={description}
          placeholder={t("details.description_placeholder")}
          className="w-full flex-1 max-h-[128px] resize-none"
          onChange={(event) => setDescription(event.target.value)}
        />
      </section>

      <div className="flex flex-col gap-3 border-t border-border pt-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="outline" className="w-full justify-between">
              <span className="truncate">
                {events.length > 0
                  ? t("details.selected_events_count", {
                      count: events.length,
                    })
                  : t("details.select_events")}
              </span>
              <CoreAngleDown className="size-3 text-muted-foreground" aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="min-w-64">
            <DropdownMenuLabel>{t("details.quick_events")}</DropdownMenuLabel>
            {PREDEFINED_EVENTS.map((eventKey) => {
              const eventLabel = t(`details.predefined_events.${eventKey}`);
              const isSelected = events.includes(eventLabel);

              return (
                <DropdownMenuCheckboxItem
                  key={eventKey}
                  checked={isSelected}
                  className="cursor-pointer"
                  onCheckedChange={() => (isSelected ? removeEvent(eventLabel) : addEvent(eventLabel))}
                  onSelect={(event) => event.preventDefault()}
                >
                  {eventLabel}
                </DropdownMenuCheckboxItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            value={eventInput}
            containerClassName="flex-1"
            placeholder={t("details.event_placeholder")}
            aria-label={t("details.custom_event_label")}
            onChange={(event) => setEventInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addEvent();
              }
            }}
          />
          <Button type="button" variant="outline" disabled={!eventInput.trim()} onClick={() => addEvent()}>
            <CoreTag className="size-3" aria-hidden="true" />
            {t("actions.add_event")}
          </Button>
        </div>

        <div className="flex min-h-6 flex-wrap gap-2">
          {events.length > 0 ? (
            events.map((event) => (
              <Badge key={event} variant="outline" className="cursor-pointer" onClick={() => removeEvent(event)}>
                {event}
                <div
                  className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
                  aria-label={t("details.remove_event", { event })}
                >
                  <CoreXmark className="size-2.5" aria-hidden="true" />
                </div>
              </Badge>
            ))
          ) : (
            <p className="text-xs/relaxed text-muted-foreground">{t("details.no_events")}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 border-t border-border pt-4">
        <CaptureMetadataRow
          label={t("metadata.organization")}
          value={activeOrganization ? `${activeOrganization.name} - ${activeOrganization.id}` : t("metadata.pending")}
          className="col-span-2"
        />

        <CaptureMetadataRow
          label={t("metadata.location")}
          value={
            position
              ? `${formatCoordinate(position.latitude)}, ${formatCoordinate(position.longitude)}`
              : t("metadata.pending")
          }
          className="min-w-0"
        />

        <CaptureMetadataRow
          label={t("metadata.accuracy")}
          value={
            position?.accuracy != null
              ? t("metadata.accuracy_value", {
                  value: Math.round(position.accuracy),
                })
              : t("metadata.pending")
          }
          className="min-w-0"
        />
      </div>
    </div>
  );
};

export { CaptureDetailsForm };
