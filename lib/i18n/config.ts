export const locales = ["bg", "el", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "bg";

export function isLocale(value: string): value is Locale {
  return locales.includes(value as Locale);
}
