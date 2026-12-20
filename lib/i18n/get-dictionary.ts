import { dictionaries } from "@/lib/i18n/dictionaries";
import { defaultLocale, isLocale, type Locale } from "@/lib/i18n/config";

export function getDictionary(locale: string): { locale: Locale; dictionary: (typeof dictionaries)[Locale] } {
  const resolved = isLocale(locale) ? locale : defaultLocale;
  return { locale: resolved, dictionary: dictionaries[resolved] };
}
