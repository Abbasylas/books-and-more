import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { readPhone } from "../lib/phone.ts";
import { orderMessage, whatsappLink } from "../lib/message.ts";
import { buildIndex, find, fold } from "../lib/search.ts";
import type { Book } from "../lib/types.ts";
import { matches } from "../scripts/resolve-covers.mjs";

const books: Book[] = JSON.parse(readFileSync(new URL("../data/catalogue.json", import.meta.url), "utf8"));
const map = new Map(books.map((b) => [b.i, b]));
const index = buildIndex(books);
const top = (q: string, adult = false) => find(index, map, q, adult).map((b) => b.t);

test("search forgives accents, case, punctuation and one typo", () => {
  assert.ok(top("etranger").includes("L'Étranger"));
  assert.ok(top("GIRLS GUIDE").includes("A Good Girl's Guide to Murder"));
  assert.ok(top("dont believe").includes("Don't Believe Everything You Think"));
  assert.equal(top("weywerd")[0], "Weyward");
  assert.ok(top("dostoevsky").length === 0 || top("dostoevsky").length < 5);
  assert.equal(top("dune")[0], "Dune");
  assert.ok(top("mcfadden").length > 5);
  assert.ok(top("hunger games").includes("Mockingjay"));
});

test("Arabic search ignores hamza, taa marbuta, vowels and the article", () => {
  assert.equal(fold("الإِتْقَان"), "الاتقان");
  for (const q of ["الاغواء", "اغواء", "الإغواء"]) assert.ok(top(q).includes("فن الإغواء"), q);
  assert.ok(top("قوه العادات").includes("قوة العادات"));
});

test("adult titles stay out until asked for", () => {
  assert.equal(top("haunting adeline").length, 0);
  assert.ok(top("haunting adeline", true).includes("Haunting Adeline"));
  assert.ok(!books.some((b) => b.t === "Pawns in the Game"));
});

test("the order reads properly in the chat", () => {
  const text = orderMessage(
    [
      { id: "a", title: "The Midnight Library", author: "Matt Haig", lang: "en" },
      { id: "b", title: "Dune", author: "Frank Herbert", lang: "en" },
      { id: "c", title: "قوة العادات", author: "تشارلز دويج", lang: "ar" },
      { id: "d", title: "Piranesi & other things? 100%", wanted: true },
    ],
    "en",
    { phone: "03 123 456", city: "Tripoli", address: "Azmi Street, Noura building, 4th floor", pin: { lat: 34.43670712, lng: 35.83443, within: 12 }, note: " Call after 5 " },
  );
  assert.equal(
    text,
    "Hello! I'd like to order:\n1. The Midnight Library, Matt Haig\n2. Dune, Frank Herbert\n3. قوة العادات، تشارلز دويج\nCould you also find: Piranesi & other things? 100%\n\nPhone: +961 3 123 456\nCity or area: Tripoli\nAddress: Azmi Street, Noura building, 4th floor\nExact location (within 12 m):\nhttps://www.google.com/maps/search/?api=1&query=34.436707,35.834430\nNote: Call after 5",
  );
  const link = new URL(whatsappLink("96181129548", text));
  assert.equal(link.pathname, "/96181129548");
  assert.equal(link.searchParams.get("text"), text);
});

test("only asking for a book sends no address", () => {
  assert.equal(orderMessage([{ id: "w", title: "Piranesi", wanted: true }], "en", { phone: "70123456", city: "Tyre" }), "Hello! Could you find: Piranesi");
});

test("phone numbers are read as people write them", () => {
  for (const [typed, full] of [
    ["70 123 456", "+961 70 123 456"],
    ["03/123456", "+961 3 123 456"],
    ["3123456", "+961 3 123 456"],
    ["01-345 678", "+961 1 345 678"],
    ["+961 81 129 548", "+961 81 129 548"],
    ["0096181129548", "+961 81 129 548"],
    ["96181129548", "+961 81 129 548"],
    ["+961 03 123 456", "+961 3 123 456"],
    ["٧٠١٢٣٤٥٦", "+961 70 123 456"],
    ["+33 6 12 34 56 78", "+33612345678"],
    ["+1 (415) 555-0100", "+14155550100"],
  ])
    assert.equal(readPhone(typed), full, typed);
  for (const typed of ["", "70 123", "hello", "0612345678", "+961 70 123", "+961 70 123 4567", "+12", "70 123 456 789"]) assert.equal(readPhone(typed), null, typed);
});

test("covers match on title and surname, or not at all", () => {
  const doc = (title: string, ...author_name: string[]) => ({ title, author_name, cover_i: 1 });
  assert.ok(matches({ title: "Weyward", author: "Emilia Hart" }, doc("Weyward", "Emilia Hart")));
  assert.ok(matches({ title: "The Subtle Art of Not Giving a F*ck", author: "Mark Manson" }, doc("Subtle Art of Not Giving a F*ck", "Mark Manson")));
  assert.ok(matches({ title: "Boundaries", author: "Henry Cloud & John Townsend" }, doc("Boundaries: When to Say Yes", "John Sims Townsend")));
  assert.ok(!matches({ title: "Weyward", author: "Emilia Hart" }, doc("Les dones Weyward", "Emilia Hart")));
  assert.ok(!matches({ title: "Winners", author: "Danielle Steel" }, doc("Winners", "Fredrik Backman")));
  assert.ok(!matches({ title: "Murdle: Volume 2", author: "G.T. Karber" }, doc("Murdle: Volume 1", "G. T. Karber")));
});

test("every title fits its spine, and no page is told more than it should be", () => {
  for (const b of books) {
    assert.ok(b.w >= 26, `${b.t} is too thin to tap`);
    assert.ok(b.f[0] >= 11 && b.f[1].length <= 4, b.t);
    assert.ok(!b.f[1].join("").includes("…"), b.t);
  }
});
