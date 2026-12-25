"use client";

import type { Book, Locale } from "@/lib/types";
import { dict } from "@/lib/i18n";
import { add, list, remove } from "@/lib/store";

/** Puts a book on the visitor's list, or takes it off. `small` is the round one on a card. */
export function AddButton({ book, locale, small }: { book: Book; locale: Locale; small?: boolean }) {
  const d = dict(locale);
  const on = list.use().some((i) => i.id === book.i);
  const pic = book.p ? `/covers/${book.i}.webp` : undefined;
  const act = () => (on ? remove(book.i) : add({ id: book.i, title: book.t, author: book.a, lang: book.l, color: book.k[0], ground: book.g, pic }));
  if (small)
    return (
      <button type="button" onClick={act} className="plus" data-on={on || undefined} aria-label={`${on ? d.remove : d.add}: ${book.t}`}>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
          <path d={on ? "m5 12.500 4.500 4.500L19 7.500" : "M12 5v14M5 12h14"} />
        </svg>
      </button>
    );
  return (
    <button type="button" onClick={act} className={`btn${on ? " btn-quiet" : ""}`}>
      {on ? d.remove : d.add}
    </button>
  );
}
