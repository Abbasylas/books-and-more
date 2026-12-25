import type { MetadataRoute } from "next";
import { books, calm, shelves, themes } from "@/lib/books";
import { href } from "@/lib/i18n";
import { SITE_URL } from "@/lib/shop";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/categories", "/how-to-order", ...themes.map((t) => `/theme/${t.id}`), ...shelves.map((s) => `/shelf/${s.id}`), ...books.filter(calm).map((b) => `/book/${b.i}`)];
  return paths.flatMap((p) => {
    const languages = { en: SITE_URL + href("en", p), ar: SITE_URL + href("ar", p) };
    return [languages.en, languages.ar].map((url) => ({ url, alternates: { languages } }));
  });
}
