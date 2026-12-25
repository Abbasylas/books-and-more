import Link from "next/link";
import type { CSSProperties } from "react";
import { calm, inTheme, onShelf, pick } from "@/lib/books";
import { dict, href } from "@/lib/i18n";
import type { Locale, Shelf } from "@/lib/types";
import { Front } from "./Book";

/** Cards that each open a page of books, with three of its covers looking out. */
export function CategoryGrid({ kind, items, locale }: { kind: "shelf" | "theme"; items: Shelf[]; locale: Locale }) {
  const d = dict(locale);
  return (
    <ul className="cats">
      {items.map((s) => (
        <li key={s.id}>
          <Link href={href(locale, `/${kind}/${s.id}`)} style={{ "--g": s.ground } as CSSProperties} className="cat">
            <span className="cat-t">{s.name[locale]}</span> <small>{d.books(s.withoutMature)}</small>
            <span className="cat-pics" aria-hidden="true">
              {pick((kind === "shelf" ? onShelf(s.id, locale) : inTheme(s.id)).filter((b) => calm(b) && b.p === 1 && !/\*|bullshit/i.test(b.t)), `cat${s.id}`, 3).map((b) => (
                <span key={b.i}>
                  <Front book={b} sizes="120px" />
                </span>
              ))}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
