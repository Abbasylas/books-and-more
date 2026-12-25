// Finds a cover on Open Library for every book, and writes data/covers.json.
//
//   CONTACT_EMAIL=you@example.com npm run covers
//
// Safe to stop and start again: it keeps what it has already looked up.
// It saves cover numbers only. The images are always loaded from Open Library.
import { readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { pathToFileURL } from "node:url";

const OUT = new URL("../data/covers.json", import.meta.url);
const email = process.env.CONTACT_EMAIL;
const API = process.env.OPEN_LIBRARY ?? "https://openlibrary.org";
// Their limit is 1 request a second, or 3 if you say who you are. Stay under both.
const PAUSE = email ? 400 : 1100;

export const fold = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, "")
    .toLowerCase()
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

const bare = (title) => fold(title).replace(/^(the|a|an|le|la|les|l|o|os|el) /, "");
/** Everything before a subtitle: "Dune: Deluxe Edition" is still Dune. */
const main = (title) => bare(title.split(/[:;(]/)[0]);

export const surnames = (author) =>
  author
    .replace(/,? tr\. .*$/, "")
    .split(/,|&/)
    .map((a) => fold(a).split(" ").at(-1))
    .filter(Boolean);

/** Right only if the title and at least one author's surname both agree. */
export function matches(book, doc) {
  if (!doc.cover_i || !doc.title || !book.author) return false;
  const title = bare(book.title) === bare(doc.title) || (main(book.title) === main(doc.title) && !/vol|volume|tome|book/i.test(book.title));
  const theirs = (doc.author_name ?? []).flatMap((a) => fold(a).split(" "));
  return title && surnames(book.author).some((s) => theirs.includes(s));
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function ask(book) {
  const url = new URL("/search.json", API);
  url.search = new URLSearchParams({
    title: book.title.replace(/ \(.*\)$/, ""),
    author: book.author.split(/,|&/)[0].trim(),
    fields: "key,title,author_name,cover_i",
    limit: "3",
  });
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": `BooksAndMoreSite (${email ?? "no contact given"})` } });
    if (res.ok) return (await res.json()).docs ?? [];
    if (res.status !== 429 && res.status < 500) throw new Error(`Open Library answered ${res.status}`);
    await wait(5000 * (attempt + 1));
  }
  throw new Error("Open Library is not answering. Try again later; progress is saved.");
}

async function run() {
  const books = JSON.parse(await readFile(new URL("../data/books.json", import.meta.url), "utf8")).filter((b) => !b.ownerReview && b.author);
  const known = existsSync(OUT) ? JSON.parse(await readFile(OUT, "utf8")) : {};
  const todo = books.filter((b) => !(b.id in known));
  console.log(`${todo.length} to look up, ${books.length - todo.length} already done.`);
  if (!email) console.log("Tip: set CONTACT_EMAIL to go three times faster.");
  const save = () => writeFile(OUT, `${JSON.stringify(known, null, 1)}\n`);

  let n = 0;
  try {
    for (const book of todo) {
      const hit = (await ask(book)).find((d) => matches(book, d));
      known[book.id] = hit ? { cover_i: hit.cover_i, key: hit.key } : null;
      if (++n % 20 === 0) {
        await save();
        console.log(`${n} of ${todo.length}`);
      }
      await wait(PAUSE);
    }
  } finally {
    await save();
  }
  const found = Object.values(known).filter(Boolean).length;
  console.log(`Done. ${found} covers found. Run "npm run build" to use them.`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href)
  run().catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
