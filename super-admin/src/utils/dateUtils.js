export const DEFAULT_TIMEZONE =
  (typeof process !== "undefined" && process.env?.NEXT_PUBLIC_APP_TIMEZONE) || "Asia/Kolkata";
export const DEFAULT_LOCALE =
  (typeof process !== "undefined" && process.env?.NEXT_PUBLIC_APP_LOCALE) || "en-IN";

let activeTimezone = DEFAULT_TIMEZONE;
let activeLocale = DEFAULT_LOCALE;

export const getTimezone = () => activeTimezone;
export const setTimezone = (tz) => {
  if (tz && typeof tz === "string") activeTimezone = tz;
};

export const getLocale = () => activeLocale;
export const setLocale = (loc) => {
  if (loc && typeof loc === "string") activeLocale = loc;
};

export const formatDate = (
  date,
  options = { day: "2-digit", month: "short", year: "numeric" },
  locale = activeLocale,
  timeZone = activeTimezone,
  fallback = "-"
) => {
  if (!date) return fallback;
  const d = new Date(date);
  if (isNaN(d.getTime())) return fallback;

  try {
    return new Intl.DateTimeFormat(locale, {
      timeZone,
      ...options,
    }).format(d);
  } catch {
    return d.toLocaleDateString();
  }
};

export const formatDateTime = (
  date,
  options = {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  },
  locale = activeLocale,
  timeZone = activeTimezone,
  fallback = "-"
) => {
  if (!date) return fallback;
  const d = new Date(date);
  if (isNaN(d.getTime())) return fallback;

  try {
    return new Intl.DateTimeFormat(locale, {
      timeZone,
      ...options,
    }).format(d);
  } catch {
    return d.toLocaleString();
  }
};

export const formatTime = (
  date,
  options = { hour: "2-digit", minute: "2-digit", hour12: true },
  locale = activeLocale,
  timeZone = activeTimezone,
  fallback = "-"
) => {
  if (!date) return fallback;
  const d = new Date(date);
  if (isNaN(d.getTime())) return fallback;

  try {
    return new Intl.DateTimeFormat(locale, {
      timeZone,
      ...options,
    }).format(d);
  } catch {
    return d.toLocaleTimeString();
  }
};

export const formatRelativeTime = (date) => {
  if (!date) return "-";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "-";

  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return "Just now";
  if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? "s" : ""} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;

  return formatDate(d);
};
