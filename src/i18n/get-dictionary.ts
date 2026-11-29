import type { Locale } from "./config";
import { defaultLocale } from "./config";

const dictionaries = {
  en: () => import("./messages/en.json").then((m) => m.default),
  fr: () => import("./messages/fr.json").then((m) => m.default),
  es: () => import("./messages/es.json").then((m) => m.default),
  pt: () => import("./messages/pt.json").then((m) => m.default),
  ar: () => import("./messages/ar.json").then((m) => m.default),
  sw: () => import("./messages/sw.json").then((m) => m.default),
} as const;

export type Dictionary = Awaited<ReturnType<(typeof dictionaries)["en"]>>;

export async function getDictionary(locale: Locale): Promise<Dictionary> {
  const load = dictionaries[locale] || dictionaries[defaultLocale];
  return load();
}
