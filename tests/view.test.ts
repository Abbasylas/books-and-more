import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { test } from "node:test";
import type { Book } from "../lib/types.ts";
import { contrast, INK } from "../scripts/colour.mjs";

const read = (f: string) => JSON.parse(readFileSync(new URL(`../${f}`, import.meta.url), "utf8"));
const books: Book[] = read("data/catalogue.json");
const byId = new Map(books.map((b) => [b.i, b]));

test("black type is easy to read on every ground, and every spine", () => {
  for (const b of books) {
    assert.ok(contrast(b.g, INK) >= 7, b.t);
    assert.ok(contrast(b.k[0], b.k[1]) >= 4.5 && contrast(b.k[2], b.k[3]) >= 4.5, b.t);
  }
});

test("the first screen only has books with a sharp picture, and nothing for adults", () => {
  const front = read("data/front.json");
  for (const id of [...front.en, ...front.ar]) {
    const b = byId.get(id);
    assert.ok(b, `${id} is not in the catalogue`);
    assert.ok(b.p === 1 && !b.m, id);
  }
});

test("every picture the site asks for is there", () => {
  for (const b of books.filter((b) => b.p)) {
    assert.ok(existsSync(new URL(`../public/covers/${b.i}.webp`, import.meta.url)), b.i);
    assert.ok(existsSync(new URL(`../public/covers/large/${b.i}.webp`, import.meta.url)), `large ${b.i}`);
  }
});

test("titles keep all their words when they are fitted", () => {
  for (const b of books) assert.equal(b.T[1].map(([line]) => line).join(" "), b.t);
});

test("every book says what it is about, in both languages, without prices or offers", () => {
  const about = read("data/about.json");
  const sales = /\$|\bUSD\b|\bdiscount|\bbundle|\bspecial offer|\bfree gift|خصم \d|تخفيضات|عرض خاص/i;
  for (const b of books) {
    for (const l of ["en", "ar"]) {
      assert.ok(about[b.i]?.[l]?.length > 20, `${b.i} ${l}`);
      assert.ok(!sales.test(about[b.i][l]), `${b.i} ${l}: ${about[b.i][l]}`);
    }
  }
});

test("every book in a theme is in the catalogue", () => {
  for (const t of read("data/themes.json").themes) for (const id of t.books ?? []) assert.ok(byId.has(id), `${t.id}: ${id}`);
});
