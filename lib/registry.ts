import type { Book, Locale } from "./types";

/** Books currently on screen, so a tap can be answered without a download. */
const seen = new Map<string, Book>();
let all: Promise<Book[]> | null = null;

export function register(books: Book[]) {
  for (const b of books) seen.set(b.i, b);
}
export const lookup = (id: string) => seen.get(id);

/** The whole catalogue, fetched once and only when something asks for it. */
export function loadAll(): Promise<Book[]> {
  all ??= fetch("/data/catalogue.json")
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json() as Promise<Book[]>;
    })
    .catch((e) => {
      all = null;
      throw e;
    });
  return all;
}

export const fetchBook = async (id: string) => {
  try {
    return (await loadAll()).find((b) => b.i === id);
  } catch {
    return undefined;
  }
};

const told = new Map<Locale, Promise<Record<string, string>>>();

/** What a book is about, for books that came from search and brought no text. */
export function aboutBook(id: string, locale: Locale): Promise<string | undefined> {
  let all = told.get(locale);
  if (!all) {
    all = fetch(`/data/about-${locale}.json`).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json() as Promise<Record<string, string>>;
    });
    told.set(locale, all);
  }
  return all.then(
    (t) => t[id],
    () => {
      told.delete(locale);
      return undefined;
    },
  );
}
