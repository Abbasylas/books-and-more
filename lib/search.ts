import MiniSearch from "minisearch";
import type { Book } from "./types.ts";

/** Folds accents, case, punctuation, and the Arabic letters people swap. */
export function fold(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .normalize("NFC")
    .toLowerCase()
    .replace(/[\u064b-\u065f\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x660))
    .replace(/ø/g, "o")
    .replace(/œ/g, "oe")
    .replace(/[’‘`´]/g, "'")
    .replace(/\*/g, "");
}

const words = (text: string) => fold(text).split(/[^\p{L}\p{N}']+/u).filter((w) => w && w !== "'");

/** "Girl's" is found as girls, "L'Étranger" as etranger, "الإغواء" as اغواء. */
function forms(word: string) {
  const plain = word.replace(/'/g, "");
  const out = new Set([plain]);
  const elided = word.match(/^(?:l|d|j|m|n|s|t|c|qu)'(.+)$/);
  if (elided) out.add(elided[1].replace(/'/g, ""));
  const possessive = word.match(/^(.+)'s$/);
  if (possessive) out.add(possessive[1].replace(/'/g, ""));
  if (/^ال../.test(plain)) out.add(plain.slice(2));
  return [...out].filter(Boolean);
}

export function buildIndex(books: Book[]) {
  const index = new MiniSearch<Book>({
    idField: "i",
    fields: ["t", "a", "r"],
    tokenize: (text) => words(text).flatMap(forms),
    processTerm: (t) => t,
  });
  index.addAll(books);
  return index;
}

export function find(index: MiniSearch<Book>, books: Map<string, Book>, query: string, adult: boolean, limit = 40) {
  // Every word has to match somewhere; any one spelling of it will do.
  const terms = words(query).map((w) => forms(w).at(-1)!);
  if (!terms.length) return [];
  return index
    .search(
      { combineWith: "AND", queries: terms },
      {
        tokenize: (t) => [t],
        prefix: (t) => t.length > 1,
        fuzzy: (t) => (t.length > 3 ? 1 : 0),
        maxFuzzy: 1,
        boost: { t: 3, a: 2 },
        weights: { fuzzy: 0.25, prefix: 0.6 },
      },
    )
    .map((r) => books.get(r.id as string)!)
    .filter((b) => adult || !b.m)
    .slice(0, limit);
}
