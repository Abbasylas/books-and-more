"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Book, Locale } from "@/lib/types";
import { dict, href } from "@/lib/i18n";
import { register } from "@/lib/registry";
import { view } from "@/lib/store";
import { useAlong } from "@/lib/useAlong";
import { AddButton } from "./AddButton";
import { bookName, Thing } from "./Book";
import { Title } from "./Title";
import { Arrow } from "./icons";

/**
 * The first screen. Swipe through the books and each one turns to face you and
 * brings its colour to the whole page. On the shelf it is simply the first row.
 */
export function Stage({ books, locale, label }: { books: Book[]; locale: Locale; label: string }) {
  register(books);
  const d = dict(locale);
  const row = useAlong<HTMLUListElement>(books);
  const box = useRef<HTMLElement>(null);
  const [at, setAt] = useState(0);
  const flip = locale === "ar" ? -1 : 1;

  useEffect(() => {
    const el = row.current!;
    const stage = box.current!;
    const bar = document.querySelector('meta[name="theme-color"]');
    let frame = 0;
    const look = () => {
      frame = 0;
      if (view.read() === "shelf") {
        bar?.setAttribute("content", "#ffffff");
        return;
      }
      const items = el.children as HTMLCollectionOf<HTMLElement>;
      const slot = items[1].offsetLeft - items[0].offsetLeft;
      const pos = Math.max(0, Math.min(books.length - 1, el.scrollLeft / slot));
      const n = Math.floor(pos);
      const part = pos - n;
      const flood = part < 0.002 || !books[n + 1] ? books[n].g : `color-mix(in oklch, ${books[n].g} ${((1 - part) * 100).toFixed(1)}%, ${books[n + 1].g})`;
      stage.style.setProperty("--flood", flood);
      for (let i = Math.max(0, n - 2); i < Math.min(items.length, n + 5); i++) items[i].style.setProperty("--off", ((i - pos) * flip).toFixed(3));
      const near = Math.round(pos);
      setAt(near);
      bar?.setAttribute("content", books[near].g);
    };
    const ask = () => (frame ||= requestAnimationFrame(look));
    const size = new ResizeObserver(ask);
    size.observe(stage);
    el.addEventListener("scroll", ask, { passive: true });
    // The opening has played. Coming back from the shelf shouldn't play it again.
    const opened = setTimeout(() => document.documentElement.classList.remove("first"), 1900);
    return () => {
      clearTimeout(opened);
      cancelAnimationFrame(frame);
      size.disconnect();
      el.removeEventListener("scroll", ask);
    };
  }, [books, flip, row]);

  const go = (way: 1 | -1) => {
    const items = row.current!.children as HTMLCollectionOf<HTMLElement>;
    row.current!.scrollBy({ left: way * (items[1].offsetLeft - items[0].offsetLeft), behavior: "smooth" });
  };

  return (
    <section ref={box} className="stage" data-mark aria-label={label} style={{ "--flood": books[0].g } as CSSProperties}>
      <div className="stage-t" aria-hidden="true">
        {books.map((b, i) => (
          <Title key={b.i} book={b} state={i === at ? "on" : i < at ? "past" : "next"} />
        ))}
      </div>
      <ul
        ref={row}
        className="row stage-row"
        data-row
        aria-label={label}
        onFocus={(e) => {
          // Moving along with the arrow keys brings each book to the front.
          if (e.target.matches(":focus-visible")) e.target.closest("li")?.scrollIntoView({ block: "nearest", inline: innerWidth < 900 ? "center" : "start" });
        }}
      >
        {books.map((b, i) => (
          <li key={b.i} className="bk" style={{ "--w": b.w, "--h": b.h, "--g": b.g, "--off": Math.min(i, 4) * flip } as CSSProperties}>
            <a href={href(locale, `/book/${b.i}`)} data-b={b.i} lang={b.l} aria-label={bookName(b, locale)}>
              <Thing book={b} eager={i === 0} large solid />
            </a>
          </li>
        ))}
      </ul>
      <div className="stage-b">
        <p className="stage-a" lang={books[at].l} aria-hidden="true">
          <bdi>{books[at].a}</bdi>
        </p>
        <AddButton book={books[at]} locale={locale} />
        <div className="stage-nav">
          <button type="button" className="icon-btn" disabled={at === 0} onClick={() => go(-flip as 1 | -1)} aria-label={d.previousBook}>
            <Arrow back />
          </button>
          <button type="button" className="icon-btn" disabled={at === books.length - 1} onClick={() => go(flip as 1 | -1)} aria-label={d.nextBook}>
            <Arrow />
          </button>
        </div>
      </div>
    </section>
  );
}
