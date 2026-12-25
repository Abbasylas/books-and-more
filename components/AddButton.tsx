"use client";

import type { Book, Locale } from "@/lib/types";
import { dict } from "@/lib/i18n";
import { add, list, remove } from "@/lib/store";

export function AddButton({ book, locale, row }: { book: Book; locale: Locale; row?: boolean }) {
  const d = dict(locale);
  const on = list.use().some((i) => i.id === book.i);
  const pic = book.p ? `/covers/${book.i}.webp` : undefined;
  const act = () => (on ? remove(book.i) : add({ id: book.i, title: book.t, author: book.a, lang: book.l, color: book.k[0], pic }));
  return (
    <button type="button" onClick={act} className={row ? "link text-btn" : `btn${on ? " btn-quiet" : ""}`} aria-label={row ? `${on ? d.remove : d.add}: ${book.t}` : undefined}>
      {on ? d.remove : d.add}
    </button>
  );
}
