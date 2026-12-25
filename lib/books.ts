import catalogue from "@/data/catalogue.json";
import grounds from "@/data/grounds.json";
import aboutData from "@/data/about.json";
import shelfData from "@/data/shelves.json";
import themeData from "@/data/themes.json";
import type { Book, Locale, Shelf } from "./types";

// Server side only: the full catalogue never travels with a page.
export const books = catalogue as unknown as Book[];
export const byId = new Map(books.map((b) => [b.i, b]));
export const calm = (b: Book) => !b.m;
// Counted from what is actually on the site, not from the source file.
export const shelves: Shelf[] = shelfData.shelves.map(({ id, name }) => ({
  id,
  name,
  ground: grounds[id as keyof typeof grounds],
  count: books.filter((b) => b.s === id).length,
  withoutMature: books.filter((b) => b.s === id && calm(b)).length,
}));

type ThemeSource = { id: string; name: Record<Locale, string>; books?: string[]; langs?: string[] };
const themeBooks = (t: ThemeSource) => (t.books ? t.books.map((id) => byId.get(id)).filter((b) => b !== undefined) : books.filter((b) => t.langs!.includes(b.l)));
export const themes: Shelf[] = (themeData.themes as ThemeSource[]).map((t) => ({
  id: t.id,
  name: t.name,
  ground: grounds[t.id as keyof typeof grounds],
  count: themeBooks(t).length,
  withoutMature: themeBooks(t).filter(calm).length,
}));
/** Every book of a theme, in the order it was listed, or by colour for a language. */
export function inTheme(id: string) {
  const t = (themeData.themes as ThemeSource[]).find((x) => x.id === id)!;
  return t.books ? themeBooks(t) : byColour(themeBooks(t));
}

const about = aboutData as Record<string, Record<Locale, string>>;
export const aboutOf = (id: string, locale: Locale) => about[id][locale];
/** The same books, each with its description in the language of the page. */
export const told = (list: Book[], locale: Locale): Book[] => list.map((b) => ({ ...b, x: aboutOf(b.i, locale) }));

/** Same numbers for the same seed, so the site looks the same on every visit. */
function dice(seed: string) {
  let a = 2166136261;
  for (const c of seed) a = Math.imul(a ^ c.codePointAt(0)!, 16777619);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Along the colour wheel from `from`. Books without a hue come last, and author order breaks ties. */
export function byColour(list: Book[], from = 0): Book[] {
  const at = (b: Book) => (b.u === undefined ? 999 : (b.u - from + 360) % 360);
  return [...list].sort((a, b) => at(a) - at(b));
}

/** One shelf, running through the colours. The Arabic site puts its Arabic books first. */
export function onShelf(id: string, locale: Locale) {
  const all = books.filter((b) => b.s === id);
  if (locale === "en") return byColour(all);
  return [...byColour(all.filter((b) => b.l === "ar")), ...byColour(all.filter((b) => b.l !== "ar"))];
}

/** Up to `count` books for a row: the best pictures first, no series taking over. */
export function pick(pool: Book[], seed: string, count: number): Book[] {
  const roll = dice(seed);
  const series = new Map<string, number>();
  return pool
    .map((b) => ({ b, r: roll() + (b.p === 1 || b.o ? 0 : b.p ? 0.7 : 1.7) }))
    .sort((x, y) => x.r - y.r)
    .map((x) => x.b)
    .filter((b) => {
      if (!b.r) return true;
      const n = (series.get(b.r) ?? 0) + 1;
      series.set(b.r, n);
      return n <= 3;
    })
    .slice(0, count);
}
