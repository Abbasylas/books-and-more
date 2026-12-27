import type { Metadata } from "next";
import { aboutOf, byId, shelves, themes } from "./books";
import { dict, href } from "./i18n";
import { NAME, SITE_URL } from "./shop";
import type { Locale } from "./types";

function page(locale: Locale, path: string, name: string, description: string, image: string): Metadata {
  const title = `${name}${dict(locale).conceptTag}`;
  const url = href(locale, path);
  return {
    title,
    description,
    alternates: { canonical: url, languages: { en: href("en", path), ar: href("ar", path), "x-default": href("en", path) } },
    openGraph: { title, description, url, siteName: NAME, locale: locale === "ar" ? "ar_LB" : "en_US", type: "website", images: [{ url: image, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image" },
  };
}

export const baseMeta: Metadata = { metadataBase: new URL(SITE_URL), applicationName: NAME, robots: { index: false, follow: false } };

export const homeMeta = (l: Locale) => page(l, "/", dict(l).metaTitle, dict(l).metaDescription, "/og/home.jpg");
export const orderMeta = (l: Locale) => page(l, "/how-to-order", `${dict(l).orderTitle}${dict(l).comma}${NAME}`, dict(l).orderSteps.slice(0, 2).join(" "), "/og/home.jpg");

export const categoriesMeta = (l: Locale) => page(l, "/categories", `${dict(l).allCategories}${dict(l).comma}${NAME}`, dict(l).categoriesMeta, "/og/home.jpg");

export function shelfMeta(l: Locale, id: string, kind: "shelf" | "theme" = "shelf") {
  const s = (kind === "shelf" ? shelves : themes).find((x) => x.id === id)!;
  return page(l, `/${kind}/${id}`, `${s.name[l]}${dict(l).comma}${NAME}`, dict(l).shelfMeta(s.name[l], dict(l).books(s.withoutMature)), "/og/home.jpg");
}

export function bookMeta(l: Locale, id: string): Metadata {
  const b = byId.get(id)!;
  const title = b.a ? dict(l).bookBy(b.t, b.a) : b.t;
  return { ...page(l, `/book/${id}`, title, aboutOf(id, l), `/og/${id}.jpg`), ...(b.m && { robots: { index: false } }) };
}
