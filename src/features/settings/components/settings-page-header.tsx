import type { ReactNode } from "react";

interface SettingsPageHeaderProps {
  description: string;
  icon: ReactNode;
  title: string;
}

const SettingsPageHeader = ({
  description,
  icon,
  title,
}: SettingsPageHeaderProps) => (
  <header className="mb-6 flex flex-col gap-1">
    <div className="flex items-center gap-1">
      <span className="text-primary/70 [&_svg]:size-3">{icon}</span>
      <h1 className="border-l-2 border-secondary pl-2 text-xs font-semibold leading-tight">
        {title}
      </h1>
    </div>

    <p className="max-w-3xl text-xs/relaxed text-muted-foreground">
      {description}
    </p>
  </header>
);

export { SettingsPageHeader };
