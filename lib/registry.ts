import type { Book } from "./types";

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
