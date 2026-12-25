import Link from "next/link";
import { books, byColour, byId, calm, onShelf, pick, shelves } from "@/lib/books";
import { dict, href } from "@/lib/i18n";
import { NAME, SITE_URL } from "@/lib/shop";
import type { Locale } from "@/lib/types";
import { Row } from "../Row";
import { Solo } from "../Solo";

export function BookPage({ id, locale }: { id: string; locale: Locale }) {
  const d = dict(locale);
  const book = byId.get(id)!;
  const shelf = shelves.find((s) => s.id === book.s)!;
  const same = onShelf(book.s, locale).filter((b) => calm(b) && b.i !== id && (!book.r || b.r !== book.r));
  // The neighbours in colour, so the row carries on from the book above it.
  const near = byColour(pick(same, id, 24), book.u);
  const series = book.r ? books.filter((b) => b.r === book.r && b.l === book.l && b.i !== id && (calm(b) || book.m)) : [];

  const ld = {
    "@context": "https://schema.org",
    "@type": "Book",
    name: book.t,
    inLanguage: book.l,
    url: `${SITE_URL}${href(locale, `/book/${id}`)}`,
    ...(book.a && { author: { "@type": "Person", name: book.a } }),
    ...(book.e && { bookEdition: book.e }),
    ...(book.r && { isPartOf: { "@type": "BookSeries", name: book.r }, ...(book.n && { position: book.n }) }),
    provider: { "@type": "BookStore", name: NAME },
  };

  return (
    <main id="books">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <Solo book={book} locale={locale} heading="h1" />
      {series.length > 0 && (
        <section className="run" data-mark>
          <h2>{d.sameSeries}</h2>
          <Row books={series} locale={locale} label={d.sameSeries} />
        </section>
      )}
      <section className="run" data-mark>
        <h2>
          <Link href={href(locale, `/shelf/${shelf.id}`)}>
            {shelf.name[locale]} <span>{d.books(shelf.withoutMature)}</span>
          </Link>
        </h2>
        <Row books={near} locale={locale} label={d.itsShelf} />
      </section>
    </main>
  );
}
