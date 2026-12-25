"use client";

import { useEffect, useState, type RefObject } from "react";
import type { Book, Locale } from "@/lib/types";
import { register } from "@/lib/registry";
import { dict } from "@/lib/i18n";
import { useAlong } from "@/lib/useAlong";
import { Tile } from "./Book";
import { Arrow } from "./icons";

/** One run of books: colour blocks edge to edge, or spines on a line. */
export function Row({ books, locale, label, tall }: { books: Book[]; locale: Locale; label: string; tall?: boolean }) {
  register(books);
  const row = useAlong<HTMLUListElement>(books);
  return (
    <div className={`rail${tall ? " rail-tall" : ""}`}>
      <ul ref={row} className="row" data-row aria-label={label}>
        {books.map((b) => (
          <Tile key={b.i} book={b} locale={locale} />
        ))}
      </ul>
      <Nudge row={row} locale={locale} />
    </div>
  );
}

/** Two arrows above a row that is longer than the window. Mouse only. */
function Nudge({ row, locale }: { row: RefObject<HTMLUListElement | null>; locale: Locale }) {
  const d = dict(locale);
  const [at, setAt] = useState<[start: boolean, end: boolean] | null>(null);

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const look = () => {
      const room = el.scrollWidth - el.clientWidth;
      const gone = Math.abs(el.scrollLeft);
      setAt(room > 24 ? [gone < 4, gone > room - 4] : null);
    };
    const size = new ResizeObserver(look);
    size.observe(el);
    el.addEventListener("scroll", look, { passive: true });
    return () => {
      size.disconnect();
      el.removeEventListener("scroll", look);
    };
  }, [row]);

  if (!at) return null;
  const go = (way: 1 | -1) => {
    const el = row.current!;
    el.scrollBy({ left: way * (locale === "ar" ? -1 : 1) * el.clientWidth * 0.7, behavior: "smooth" });
  };
  return (
    <div className="nudge">
      <button type="button" tabIndex={-1} className="icon-btn" disabled={at[0]} onClick={() => go(-1)} aria-label={d.back}>
        <Arrow back />
      </button>
      <button type="button" tabIndex={-1} className="icon-btn" disabled={at[1]} onClick={() => go(1)} aria-label={d.along}>
        <Arrow />
      </button>
    </div>
  );
}
