import { Locale } from "@/i18n/routing";
import { User } from "@/lib/auth/client";

type EmailUser = Pick<User, "email" | "name">;

export interface Activity {
  country: string | null;
  browser: string | null;
  os: string | null;
}

interface TemplatesProps {
  user: EmailUser;
  url: string;
  locale: Locale;
  activity?: Activity;
}

export type { EmailUser, TemplatesProps };
