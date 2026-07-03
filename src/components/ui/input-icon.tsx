"use client";

import * as React from "react";
import { coreRegularViewBoxes, ZCore, type CoreIconName } from "@zcorvus/core-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils/cn";

export interface InputIconProps extends Omit<
  React.ComponentProps<"input">,
  "type" | "value" | "onChange"
> {
  value?: CoreIconName;
  onChange?: (value: CoreIconName) => void;
  isInvalid?: boolean;
  containerClassName?: string;
}

const CORE_ICONS = Object.keys(coreRegularViewBoxes) as CoreIconName[];
const ICON_RANDOM = CORE_ICONS[Math.floor(Math.random() * CORE_ICONS.length)];

const InputIcon = React.forwardRef<HTMLInputElement, InputIconProps>(
  (
    {
      value: propValue = ICON_RANDOM,
      onChange,
      className,
      containerClassName,
      isInvalid,
      disabled,
      name,
      ...props
    },
    ref,
  ) => {
    const common = useTranslations("common");
    const [open, setOpen] = React.useState(false);
    const [value, setValue] = React.useState<CoreIconName>(propValue);
    const [draft, setDraft] = React.useState<CoreIconName>(propValue);
    const [search, setSearch] = React.useState("");

    React.useEffect(() => {
      setValue(propValue);
      setDraft(propValue);
    }, [propValue]);

    const filtered = React.useMemo(
      () =>
        CORE_ICONS.filter((iconName) =>
          iconName.toLowerCase().includes(search.toLowerCase()),
        ),
      [search],
    );

    const handleConfirm = React.useCallback(() => {
      setValue(draft);
      onChange?.(draft);
      setOpen(false);
    }, [draft, onChange]);

    const handleCancel = React.useCallback(() => {
      setDraft(value);
      setOpen(false);
    }, [value]);

    return (
      <Popover open={open} onOpenChange={setOpen}>
        <input
          {...props}
          ref={ref}
          type="hidden"
          name={name}
          value={value}
          readOnly
        />

        <PopoverTrigger asChild>
          <button
            type="button"
            disabled={disabled}
            className={cn(
              "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input-30 border-input flex h-9 w-full min-w-0 rounded-lg border bg-transparent px-4 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40",
              isInvalid &&
              "border-destructive/70 focus-visible:border-destructive/50 focus-visible:ring-destructive/50",
              containerClassName,
            )}
          >
            <div
              className={cn(
                "grid w-full place-content-center rounded-b-md rounded-tr-lg border-border",
                className,
              )}
            >
              <ZCore name={value} className="size-4" />
            </div>
          </button>
        </PopoverTrigger>

        <PopoverContent
          sideOffset={8}

          className="flex flex-col max-w-[319px] w-full gap-6 px-4 py-4">
          <Input
            type="text"
            placeholder={common("input_icon.search_placeholder")}
            className="w-full rounded border px-2 py-1 text-sm"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <div className="flex h-[116px] flex-wrap gap-1 overflow-y-auto">
            {filtered.length === 0 && (
              <div className="grid h-full w-full place-content-center">
                <p className="text-sm text-muted-foreground">
                  {common("input_icon.not_found", { name: search })}
                </p>
              </div>
            )}

            {filtered.map((iconName) => (
              <Button
                key={iconName}
                type="button"
                variant="outline"
                size="icon"
                className={cn(
                  "p-0.5",
                  draft === iconName && "ring-2 ring-primary",
                )}
                onClick={() => setDraft(iconName)}
              >
                <ZCore name={iconName} />
              </Button>
            ))}
          </div>

          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleCancel}
            >
              {common("actions.cancel")}
            </Button>
            <Button type="button" size="sm" onClick={handleConfirm}>
              {common("actions.confirm")}
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    );
  },
);

InputIcon.displayName = "InputIcon";

export { InputIcon };
