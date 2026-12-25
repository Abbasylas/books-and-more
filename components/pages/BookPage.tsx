import { aboutOf, books, byColour, byId, calm, onShelf, pick, shelves, told } from "@/lib/books";
import { dict, href } from "@/lib/i18n";
import { NAME, SITE_URL } from "@/lib/shop";
import type { Locale } from "@/lib/types";
import { Panel } from "../Panel";
import { Solo } from "../Solo";

export function BookPage({ id, locale }: { id: string; locale: Locale }) {
  const d = dict(locale);
  const [book] = told([byId.get(id)!], locale);
  const shelf = shelves.find((s) => s.id === book.s)!;
  const same = onShelf(book.s, locale).filter((b) => calm(b) && b.i !== id && (!book.r || b.r !== book.r));
  // The neighbours in colour, so the row carries on from the book above it.
  const near = byColour(pick(same, id, 16), book.u);
  const series = book.r ? books.filter((b) => b.r === book.r && b.l === book.l && b.i !== id && (calm(b) || book.m)) : [];

  const ld = {
    "@context": "https://schema.org",
    "@type": "Book",
    name: book.t,
    description: aboutOf(id, locale),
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
      {series.length > 0 && <Panel title={d.sameSeries} ground={book.g} books={told(series, locale)} locale={locale} />}
      <Panel title={shelf.name[locale]} to={`/shelf/${shelf.id}`} count={shelf.withoutMature} ground={shelf.ground} books={told(near, locale)} locale={locale} />
    </main>
  );
}
