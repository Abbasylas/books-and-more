// Turns data/books.json into the catalogue the site uses: drops what must not
// be shown, gives every book its colours and its size, and fits its type.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { contrast, coverHue, far, fromOklch, INK, mix, PAPER, readable, textOn } from "./colour.mjs";
import { fit, poster, width } from "./type.mjs";

const json = async (f) => JSON.parse(await readFile(new URL(`../data/${f}`, import.meta.url), "utf8"));
const raw = await json("books.json");
const shelves = (await json("shelves.json")).shelves.map((s) => s.id);
const themes = (await json("themes.json")).themes;
const about = await json("about.json");
const covers = existsSync(new URL("../data/covers.json", import.meta.url)) ? await json("covers.json") : {};

/** The hue of each shelf, for covers we set for books that bring no colour of their own. */
const HUE = {
  fiction: 65, classics: 150, thriller: 25, fantasy: 290, horror: 40, romance: 0, mind: 230, philosophy: 110,
  business: 90, science: 200, lives: 50, health: 135, spirit: 260, kids: 95, university: 175,
};

/*
 * The palette: one soft pastel for each category, and it is the only ground a
 * book ever stands on. The two that sit side by side in a two-column list are
 * opposites, or close to it, in hue or in lightness. All of them carry black type.
 */
const PALETTE = {
  fiction: "#f3dcc4", classics: "#cbd8bc",
  thriller: "#efc4bf", fantasy: "#d8cfeb",
  horror: "#dcc3d6", romance: "#f6d8dd",
  mind: "#c6d9e8", philosophy: "#e3e3c2",
  business: "#f1e3b4", science: "#c3e0da",
  lives: "#ddcdbb", health: "#c4ddc8",
  spirit: "#c9d0ec", kids: "#f2cdb8",
  university: "#d5d8da",
};
/** A collection that cuts across the categories borrows one of the same colours. */
const THEME = { arabic: "classics", autumn: "fiction", witches: "fantasy", vampires: "thriller", french: "mind" };

/* ---------- chance, but the same every time ---------- */
const hash = (s) => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  h ^= h >>> 15;
  h = Math.imul(h, 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
};
const dice = (seed) => {
  let a = hash(seed);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/* ---------- size on the shelf: [height from, to, thickness from, to] ---------- */
const SIZE = {
  university: [198, 212, 40, 54],
  kids: [160, 212, 28, 36],
  classics: [174, 196, 30, 42],
  philosophy: [172, 200, 30, 42],
  romance: [178, 200, 32, 44],
  fantasy: [186, 212, 36, 50],
  business: [188, 212, 32, 44],
};
const LAYOUTS = ["plain", "over", "head", "foot"];
const AUTHOR = 13;

function measure(book, layout, h, w) {
  const rtl = book.lang === "ar";
  const o = { rtl, max: rtl ? 32 : 40, maxLines: 3 };
  const t = book.title;
  const aw = book.author ? width(book.author, "bold") * AUTHOR : 0;
  const depth = w - 7;
  if (layout === "over") {
    if (!book.author || w < 38 || aw > h - 24) return null;
    return { ...fit(t, h - 24, depth - 15, { ...o, maxLines: 1 }), author: true };
  }
  if (layout === "foot") {
    if (!book.author || aw > h * 0.42) return null;
    const foot = Math.round(Math.max(h * 0.28, aw + 18));
    return { ...fit(t, h - foot - 20, depth, o), author: true, foot };
  }
  const taken = layout === "head" ? 44 : 22;
  const bare = fit(t, h - taken, depth, o);
  if (book.author) {
    const shared = fit(t, h - taken - aw - 14, depth, o);
    if (shared.size >= Math.max(18, bare.size * 0.72)) return { ...shared, author: true };
  }
  return bare;
}

/* ---------- build ---------- */
const out = [];
const sets = new Map();

for (const b of raw) {
  if (b.ownerReview) continue;
  // "(… edition)" and "(50-book set)" describe the object, not the work.
  let { title, edition } = b;
  const paren = title.match(/^(.*) \(([^)]+)\)$/);
  if (paren && /edition|set$/i.test(paren[2])) [title, edition] = [paren[1], paren[2]];
  else if (paren && paren[2] === b.author) title = paren[1];
  const book = { ...b, title, edition };

  const rtl = b.lang === "ar";
  const key = b.series ? `series:${b.series}:${b.lang}` : null;
  const roll = dice(key ?? b.id);
  const own = dice(`${b.id}look`);

  /* the spine */
  const [h0, h1, w0, w1] = SIZE[b.shelf] ?? [178, 212, 32, 46];
  let h = Math.round(h0 + roll() * (h1 - h0));
  let w = Math.round(w0 + roll() * (w1 - w0));
  const order = LAYOUTS.map((l) => [roll(), l]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  let spine = null;
  if (sets.has(key)) {
    ({ h, w } = sets.get(key));
    const m = measure(book, sets.get(key).layout, h, w);
    if (m) spine = { layout: sets.get(key).layout, ...m };
  }
  // Thicken the book a little if its title would otherwise be hard to read.
  for (let grow = 0; grow <= 18 && !spine; grow += 6) {
    const tries = order.map((l) => ({ layout: l, ...(measure(book, l, h, w + grow) ?? { size: 0 }) }));
    const good = tries.find((t) => t.size >= 18);
    if (good || grow === 18) {
      spine = good ?? tries.sort((x, y) => y.size - x.size)[0];
      w += grow;
      if (key) sets.set(key, { h, w, layout: spine.layout });
    }
  }

  /* colours */
  const plate = b.coverQuality === "clean" ? 1 : b.coverQuality === "rough edges" ? 2 : 0;
  const shelfHue = HUE[b.shelf];
  const hue = plate ? await coverHue(fileURLToPath(new URL(`../public/covers/${b.id}.webp`, import.meta.url))) : (shelfHue + 360 + Math.round((dice(`${key ?? b.id}hue`)() - 0.5) * 130)) % 360;
  const g = PALETTE[b.shelf];
  let back;
  let accent;
  if (b.spine) {
    [back, accent] = [b.spine.background, b.spine.accent];
  } else {
    // A cover we set ourselves: strong, flat, and never the ground it stands on.
    const look = Math.floor(own() * 4);
    back = [fromOklch(0.36, 0.13, hue), INK, fromOklch(0.62, 0.2, (hue + 150) % 360), PAPER][look];
    accent = [g, g, INK, fromOklch(0.62, 0.2, hue)][look];
  }
  const [bg, text] = readable(back);
  if (!far(accent, bg)) accent = mix(bg, text, 0.62);

  /* type on the front, and at full screen */
  const front = fit(title, 104, 108, { rtl, max: rtl ? 44 : 52, maxLines: 6 });
  const screen = poster(title, { rtl });

  out.push({
    i: b.id,
    t: title,
    a: b.author ?? undefined,
    l: b.lang,
    s: b.shelf,
    r: b.series ?? undefined,
    n: b.seriesNumber ?? undefined,
    e: edition ?? undefined,
    m: b.mature ? 1 : undefined,
    d: b.lastPosted ?? undefined,
    o: covers[b.id]?.cover_i ?? undefined,
    p: plate || undefined,
    h,
    w,
    y: LAYOUTS.indexOf(spine.layout),
    k: [bg, text, ...readable(accent)],
    g,
    u: hue ?? undefined,
    f: [spine.size, spine.lines, spine.author ? 1 : 0, spine.foot ?? 0],
    c: [front.size, front.lines],
    T: [screen.height, screen.lines],
  });
}

// Shelf order: by author's surname, series kept together and in sequence.
const surname = (b) => (b.l === "ar" ? (b.a ?? "") : (b.a ?? "").split(/,|&/)[0].trim().split(" ").at(-1));
const collate = new Intl.Collator("en", { sensitivity: "base" });
out.sort(
  (a, b) =>
    shelves.indexOf(a.s) - shelves.indexOf(b.s) ||
    Number(a.l === "ar") - Number(b.l === "ar") ||
    Number(!a.a) - Number(!b.a) ||
    collate.compare(surname(a), surname(b)) ||
    collate.compare(a.r ?? "", b.r ?? "") ||
    (a.n ?? 0) - (b.n ?? 0) ||
    collate.compare(a.t, b.t),
);

await mkdir(new URL("../public/data/", import.meta.url), { recursive: true });
await writeFile(new URL("../data/grounds.json", import.meta.url), JSON.stringify({ ...PALETTE, ...Object.fromEntries(themes.map((t) => [t.id, PALETTE[THEME[t.id]]])) }, null, 1));
const text = JSON.stringify(out);
await writeFile(new URL("../data/catalogue.json", import.meta.url), text);
await writeFile(new URL("../public/data/catalogue.json", import.meta.url), text);

// What each book is about, one file per language, fetched only when a page didn't bring it.
for (const lang of ["en", "ar"]) {
  const lines = Object.fromEntries(out.map((b) => [b.i, about[b.i]?.[lang]]));
  const none = Object.keys(lines).filter((id) => !lines[id]);
  if (none.length) throw new Error(`No ${lang} description for ${none.join(", ")}`);
  await writeFile(new URL(`../public/data/about-${lang}.json`, import.meta.url), JSON.stringify(lines));
}
const low = (f) => Math.min(...out.map(f)).toFixed(2);
console.log(`${out.length} books, ${out.filter((b) => b.p || b.o).length} with a cover picture`);
console.log(`Smallest spine type ${low((b) => b.f[0])}. Lowest contrast: spines ${low((b) => Math.min(contrast(b.k[0], b.k[1]), contrast(b.k[2], b.k[3])))}, grounds ${low((b) => contrast(b.g, INK))}`);
if (out.some((b) => textOn(b.g) !== INK)) throw new Error("A ground is too dark for black type");
