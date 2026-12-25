import Link from "next/link";
import type { CSSProperties } from "react";
import { dict, href } from "@/lib/i18n";
import type { Book, Locale } from "@/lib/types";
import { Arrow } from "./icons";
import { Row } from "./Row";

/** A heading and its row of books as one block of colour, with white space before the next one. */
export function Panel({ title, to, count, ground, books, locale }: { title: string; to?: string; count?: number; ground: string; books: Book[]; locale: Locale }) {
  const d = dict(locale);
  return (
    <section className="panel" data-mark style={{ "--g": ground } as CSSProperties}>
      <div className="panel-top">
        <h2>{title}</h2>
        {to && (
          <Link href={href(locale, to)} aria-label={`${d.seeAll}: ${title}`}>
            {d.seeAll}
            {count ? <small>{count}</small> : null}
            <Arrow />
          </Link>
        )}
      </div>
      <Row books={books} locale={locale} label={title} />
    </section>
  );
}
