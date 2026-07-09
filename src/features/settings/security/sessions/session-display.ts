import type { ListSessions } from "@/lib/auth/client";
import { UAParser } from "ua-parser-js";

type ListedSession = ListSessions[number];
type SessionDeviceType = "desktop" | "mobile" | "tablet";

interface GetSessionDisplayInput {
  labels: {
    desktop: string;
    mobile: string;
    tablet: string;
    unknownBrowser: string;
    unknownCountry: string;
    unknownOs: string;
  };
  locale: string;
  session: ListedSession;
}

const getRelativeTime = (date: Date | string | null | undefined, locale: string) => {
  if (!date) {
    return null;
  }

  const formatter = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  const diffMs = new Date(date).getTime() - Date.now();
  const diffMinutes = Math.round(diffMs / 60000);
  const absMinutes = Math.abs(diffMinutes);

  if (absMinutes < 60) {
    return formatter.format(diffMinutes, "minute");
  }

  const diffHours = Math.round(diffMinutes / 60);
  const absHours = Math.abs(diffHours);

  if (absHours < 24) {
    return formatter.format(diffHours, "hour");
  }

  return formatter.format(Math.round(diffHours / 24), "day");
};

const getDeviceType = (type: string | undefined): SessionDeviceType => {
  if (type === "mobile") {
    return "mobile";
  }

  if (type === "tablet") {
    return "tablet";
  }

  return "desktop";
};

const getDeviceTypeLabel = (deviceType: SessionDeviceType, labels: GetSessionDisplayInput["labels"]) => {
  const labelByType = {
    desktop: labels.desktop,
    mobile: labels.mobile,
    tablet: labels.tablet,
  };

  return labelByType[deviceType];
};

const getCountryName = (country: null | string | undefined, labels: GetSessionDisplayInput["labels"], locale: string) => {
  const code = country?.trim().toUpperCase();

  if (!code || !/^[A-Z]{2}$/.test(code)) {
    return labels.unknownCountry;
  }

  try {
    const regionDisplay = new Intl.DisplayNames([locale], { type: "region" });

    return regionDisplay.of(code) ?? code;
  } catch {
    return code;
  }
};

const getSessionDisplay = ({ labels, locale, session }: GetSessionDisplayInput) => {
  const result = new UAParser(session.userAgent ?? "").getResult();
  const browser = result.browser.name ?? labels.unknownBrowser;
  const os = result.os.name ?? labels.unknownOs;
  const deviceType = getDeviceType(result.device.type);
  const deviceTypeLabel = getDeviceTypeLabel(deviceType, labels);

  return {
    browser,
    countryName: getCountryName(session.country, labels, locale),
    deviceType,
    deviceTypeLabel,
    os,
    relativeTime: getRelativeTime(session.updatedAt ?? session.createdAt, locale),
    title: `${browser} ${os} (${deviceTypeLabel})`,
  };
};

export { getSessionDisplay };
export type { SessionDeviceType };
