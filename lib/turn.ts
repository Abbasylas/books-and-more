import { flushSync } from "react-dom";
import { view } from "./store";
import type { View } from "./types";

export const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const EASE = "cubic-bezier(0.3, 0.7, 0.1, 1)";

/** What a book is standing at right now: 0 shows its cover, 90 its spine. */
export const turnOf = (object: Element) => parseFloat(getComputedStyle(object).getPropertyValue("--turn")) || 0;

const near = (r: DOMRect) => r.width > 0 && r.bottom > -80 && r.top < innerHeight + 80 && r.right > -80 && r.left < innerWidth + 80;

type Seen = { box: DOMRect; ground?: DOMRect; turn: number };

/** Every book on screen and where it is. Looks only inside sections that are on screen themselves. */
function look() {
  const seen = new Map<HTMLElement, Seen>();
  for (const part of document.querySelectorAll<HTMLElement>("#site [data-mark]")) {
    if (!near(part.getBoundingClientRect())) continue;
    part.dataset.near = "";
    for (const o of part.querySelectorAll<HTMLElement>("[data-o]")) {
      const box = o.getBoundingClientRect();
      if (near(box)) seen.set(o, { box, ground: o.closest("li")?.getBoundingClientRect(), turn: turnOf(o) });
    }
  }
  return seen;
}

/** Runs `change`, then lets every book on screen travel from where it was to where it is now. */
export function travel(change: () => void, duration = 620) {
  if (still()) return flushSync(change);
  const root = document.documentElement;
  const mine = String(performance.now());
  root.dataset.moving = mine;
  const was = look();
  flushSync(change);
  const now = look();

  // All the reading first, then all the moving, so the page is laid out once.
  const trips: (() => Animation)[] = [];
  let n = 0;
  for (const o of new Set([...now.keys(), ...was.keys()])) {
    if (!o.isConnected) continue;
    const from = was.get(o);
    const to = now.get(o) ?? { box: o.getBoundingClientRect(), ground: o.closest("li")?.getBoundingClientRect(), turn: turnOf(o) };
    if (!to.box.width) continue;
    if (!from) {
      trips.push(() => o.animate({ opacity: [0, 1] }, { duration: 260, delay: 200, fill: "backwards" }));
      continue;
    }
    const x = from.box.left + from.box.width / 2 - to.box.left - to.box.width / 2;
    const y = from.box.top + from.box.height / 2 - to.box.top - to.box.height / 2;
    const s = from.box.height / to.box.height;
    if (Math.abs(x) + Math.abs(y) + Math.abs(s - 1) * 100 + Math.abs(to.turn - from.turn) < 1) continue;
    const timing = { duration, delay: Math.min(160, 9 * n++), easing: EASE, fill: "backwards" } as const;
    trips.push(() =>
      o.animate(
        [
          { transform: `translate(${x}px, ${y}px) scale(${s})`, "--turn": `${from.turn}deg` },
          { transform: "none", "--turn": `${to.turn}deg` },
        ],
        timing,
      ),
    );
    const [g, h] = [from.ground, to.ground];
    const block = o.closest("li")?.querySelector(".g");
    if (block && g && h?.width) {
      const shift = `translate(${g.left - h.left}px, ${g.top - h.top}px) scale(${g.width / h.width}, ${g.height / h.height})`;
      trips.push(() => block.animate({ transform: [shift, "none"] }, timing));
    }
  }
  Promise.allSettled(trips.map((go) => go().finished)).then(() => {
    if (root.dataset.moving !== mine) return;
    delete root.dataset.moving;
    document.querySelectorAll<HTMLElement>("[data-near]").forEach((part) => delete part.dataset.near);
  });
}

/** Which book a row was on when the view last changed, for as long as nobody scrolls it. */
const places = new WeakMap<Element, { li: Element; left: number }>();

/** For every row on screen, the book it is on, and a way to go back to it. */
function holdRows() {
  const rows = [...document.querySelectorAll<HTMLElement>("#site [data-mark] .row")].filter((r) => near(r.getBoundingClientRect()));
  const middle = (r: DOMRect) => r.left + r.width / 2;
  const kept = rows.map((row) => {
    const place = places.get(row);
    if (place && Math.abs(place.left - row.scrollLeft) < 3) return { row, li: place.li };
    if (!row.scrollLeft) return { row, li: row.children[0] };
    const centre = middle(row.getBoundingClientRect());
    const off = (li: Element) => Math.abs(middle(li.getBoundingClientRect()) - centre);
    return { row, li: [...row.children].reduce((a, b) => (off(b) < off(a) ? b : a)) };
  });
  return () => {
    const moves = kept.map(({ row, li }) => middle(li.getBoundingClientRect()) - middle(row.getBoundingClientRect()));
    kept.forEach(({ row, li }, n) => {
      row.scrollBy({ left: moves[n], behavior: "instant" });
      places.set(row, { li, left: row.scrollLeft });
    });
  };
}

/** Switches between covers and shelf, and keeps the visitor's place on the page. */
export function show(next: View) {
  if (view.read() === next) return;
  document.documentElement.classList.remove("first");
  const marks = [...document.querySelectorAll<HTMLElement>("#site [data-mark]")];
  const here = scrollY < 40 ? undefined : marks.find((m) => m.getBoundingClientRect().bottom > 120);
  const top = here?.getBoundingClientRect().top ?? 0;
  const putBack = holdRows();
  travel(() => {
    view.set(next);
    putBack();
    if (here) scrollBy({ top: here.getBoundingClientRect().top - Math.max(top, 0), behavior: "instant" });
  });
}
