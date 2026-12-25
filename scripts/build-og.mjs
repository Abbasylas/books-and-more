// One share image per book: its title and its cover on its own colour.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";
import sharp from "sharp";
import { INK, mix } from "./colour.mjs";
import { fit } from "./type.mjs";

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const books = JSON.parse(await readFile(at("../data/catalogue.json"), "utf8"));
const first = JSON.parse(await readFile(at("../data/front.json"), "utf8")).en;
const font = {
  loadSystemFonts: false,
  fontFiles: ["eb-garamond-latin-500", "eb-garamond-latin-600", "amiri-arabic-700"].map((f) => at(`./fonts/${f}.ttf`)),
  defaultFontFamily: "EB Garamond",
};
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

function text(lines, { x, y, size, fill = INK, end, black = true, lead = 0.98 }) {
  return lines
    .map((l, n) => {
      // The renderer lays every line out left to right, so closing punctuation
      // is pinned to the word before it.
      const ar = /[\u0600-\u06ff]/.test(l);
      const words = esc(ar ? l.replace(/([،.؟!])$/, "$1\u200f") : l);
      return `<text x="${x}" y="${(y + n * size * lead).toFixed(1)}" font-family="${ar ? "Amiri" : "EB Garamond"}" font-weight="${ar ? 700 : black ? 500 : 600}" font-size="${size}" fill="${fill}" text-anchor="${end ? "end" : "start"}">${words}</text>`;
    })
    .join("");
}

const H = 500;
const W = 330;
const TOP = 65;

/** A cover we set ourselves, as the site draws it. */
function set(b, x) {
  const [back, ink, accent, onAccent] = b.k;
  const u = H / 200;
  const ar = b.l === "ar";
  const side = ar ? x + W - 13 * u : x + 13 * u;
  const lead = ar ? 1.3 : 0.98;
  const size = b.c[0] * u;
  const tall = (b.c[1].length - 1) * size * lead;
  const shape = [
    `<rect x="${x}" y="${TOP + H * 0.66}" width="${W}" height="${H * 0.34}" fill="${accent}"/>`,
    `<circle cx="${ar ? x + W - 44 * u : x + 44 * u}" cy="${TOP + 69 * u}" r="${31 * u}" fill="${accent}"/>`,
    `<rect x="${x}" y="${TOP}" width="${W}" height="${8 * u}" fill="${accent}"/>`,
    `<rect x="${ar ? x : x + W / 2}" y="${TOP + H - 76 * u}" width="${W / 2}" height="${46 * u}" fill="${accent}"/>`,
  ][b.y];
  const base = b.y === 1 ? TOP + H - 16 * u - tall : TOP + 14 * u + size * 0.67;
  const author = b.a ? fit(b.a, 100, 12, { rtl: ar, max: 11, maxLines: 1, floor: 7 }) : null;
  return `<rect x="${x}" y="${TOP}" width="${W}" height="${H}" fill="${back}"/>${shape}${text(b.c[1], { x: side, y: base, size, fill: ink, end: ar, lead })}${
    author ? text(author.lines, { x: side, y: b.y === 1 ? TOP + 23 * u : TOP + H - 13 * u, size: author.size * u, fill: b.y === 0 ? onAccent : ink, end: ar, black: false }) : ""
  }`;
}

const icon = (await readFile(at("../app/icon.svg"), "utf8")).match(/<g transform[\s\S]*<\/g>/)[0].replace("#c6a24a", INK);
const name = (x, end) => `<g transform="translate(${end ? x - 306 : x - 8} 502)">${icon}</g>${text(["Books And More"], { x: end ? x : x + 60, y: 546, size: 34, end })}`;
const page = (ground, inside) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><filter id="soft" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur stdDeviation="22"/></filter></defs><rect width="1200" height="630" fill="${ground}"/>${inside}</svg>`;
const shadow = (x, w) => `<rect x="${x + 14}" y="${TOP + 50}" width="${w - 28}" height="${H - 20}" fill="#000" opacity=".42" filter="url(#soft)"/>`;

const dir = at("../public/og/");
await mkdir(dir, { recursive: true });
const save = async (id, svg, pictures) => {
  const base = new Resvg(svg, { font }).render().asPng();
  await writeFile(`${dir}${id}.jpg`, await sharp(base).composite(pictures).jpeg({ quality: 78, mozjpeg: true }).toBuffer());
};
const picture = async (b, w, h) => sharp(at(`../public/covers/${b.i}.webp`)).resize(w, h, { fit: "cover" }).sharpen({ sigma: 0.8 }).toBuffer();

for (const b of books) {
  const rtl = b.l === "ar";
  const bound = rtl || b.l === "ja";
  const spine = Math.round((b.w / b.h) * H * 0.34);
  // The type starts at the reading side, the book stands on the other.
  const x = rtl ? 70 : 1200 - 70 - W - spine;
  const cover = bound ? x : x + spine;
  const edge = rtl ? 1200 - 64 : 64;
  const t = fit(b.t, 1200 - W - spine - 70 - 64 - 56, 330, { rtl, max: 176, maxLines: 5, earn: 1.06 });
  const lead = rtl ? 1 : 0.82;
  const under = 74 + t.size * (rtl ? 0.8 : 0.68) + (t.lines.length - 1) * t.size * lead;
  const a = b.a ? fit(b.a, 560, 80, { rtl, max: 40, maxLines: 2 }) : null;
  await save(
    b.i,
    page(
      b.g,
      `${shadow(x, W + spine)}<rect x="${bound ? x + W : x}" y="${TOP}" width="${spine}" height="${H}" fill="${mix(b.k[0], "#000000", 0.26)}"/>${b.p ? "" : set(b, cover)}${text(t.lines, { x: edge, y: 74 + t.size * (rtl ? 0.8 : 0.68), size: t.size, end: rtl, lead })}${
        a ? text(a.lines, { x: edge, y: under + 40 + a.size * 0.7, size: a.size, end: rtl, black: false, lead: 1 }) : ""
      }${name(edge, rtl)}`,
    ),
    b.p ? [{ input: await picture(b, W, H), left: cover, top: TOP }] : [],
  );
}

// The home page: the name, and the first three books.
const trio = first.slice(0, 3).map((id) => books.find((b) => b.i === id));
await save(
  "home",
  page(trio[0].g, `${text(["Books", "And", "More"], { x: 60, y: 172, size: 190, lead: 0.8 })}${text(["A Lebanese bookshop"], { x: 64, y: 560, size: 40, black: false })}`),
  await Promise.all(trio.map(async (b, n) => ({ input: await picture(b, 220, 333), left: 572 + n * 188, top: [170, 80, 210][n] }))),
);
console.log(`${books.length + 1} share images`);
