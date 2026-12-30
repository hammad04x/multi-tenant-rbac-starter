export const DEFAULT_TIMEZONE = process.env.APP_TIMEZONE || "Asia/Kolkata";
export const DEFAULT_LOCALE = process.env.APP_LOCALE || "en-IN";

export const formatDate = (
  date,
  options = { day: "2-digit", month: "short", year: "numeric" },
  locale = DEFAULT_LOCALE,
  timeZone = DEFAULT_TIMEZONE
) => {
  if (!date) return "-";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "-";
  return new Intl.DateTimeFormat(locale, { timeZone, ...options }).format(d);
};

export const toISTDateString = (date, timeZone = DEFAULT_TIMEZONE) => {
  if (!date) return null;
  const d = new Date(date);
  if (isNaN(d.getTime())) return null;
  const parts = new Intl.DateTimeFormat("en-IN", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(d);
  const p = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${p.year}-${p.month}-${p.day}`;
};
