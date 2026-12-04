import type { Lang } from "@/shared/i18n/dictionary";

// Latin digits in both languages ("nu-latn"), which is what shops in Lebanon use day to day.
const locale = (lang: Lang) => (lang === "ar" ? "ar-u-nu-latn" : "en-US");

export const money = (lang: Lang, n: number) =>
  new Intl.NumberFormat(locale(lang), { style: "currency", currency: "USD", currencyDisplay: "narrowSymbol", minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(n);

/** Format a YYYY-MM-DD calendar date without timezone drift. */
export const longDay = (lang: Lang, iso: string) =>
  new Intl.DateTimeFormat(locale(lang), { dateStyle: "medium", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
export const shortDay = (lang: Lang, iso: string) =>
  new Intl.DateTimeFormat(locale(lang), { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

/** Today's date in the user's own timezone as YYYY-MM-DD. */
export const today = () => new Date().toLocaleDateString("en-CA");
export const localDay = (iso: string) => new Date(iso).toLocaleDateString("en-CA");
