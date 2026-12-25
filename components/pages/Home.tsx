import Link from "next/link";
import type { CSSProperties } from "react";
import front from "@/data/front.json";
import { books, byColour, byId, calm, onShelf, pick, shelves } from "@/lib/books";
import { openingScript } from "@/lib/boot";
import { dict, href } from "@/lib/i18n";
import type { Book, Locale } from "@/lib/types";
import { Ask } from "../Ask";
import { Front } from "../Book";
import { Row } from "../Row";
import { Stage } from "../Stage";

// The front of the shop keeps its language clean.
const polite = (b: Book) => calm(b) && !/\*|bullshit/i.test(b.t);

/** Every row on the home page. A book stands on one of them, never two. */
function rows(locale: Locale) {
  const first = front[locale].map((id) => byId.get(id)).filter((b) => b !== undefined && polite(b)) as Book[];
  const used = new Set([...front.en, ...front.ar]);
  const row = (pool: Book[], seed: string, from: number) => {
    const chosen = pick(pool.filter((b) => polite(b) && !used.has(b.i)), seed, 24);
    chosen.forEach((b) => used.add(b.i));
    return byColour(chosen, from);
  };
  return {
    first,
    arabic: row(books.filter((b) => b.l === "ar"), "arabic", 40),
    thriller: row(books.filter((b) => b.s === "thriller"), "thriller", 330),
    fiction: row(books.filter((b) => b.s === "fiction" && b.l === "en"), "fiction", 200),
    french: row(books.filter((b) => b.l === "fr" || b.l === "pt"), "french", 0),
    business: row(books.filter((b) => b.s === "business"), "business", 80),
    kids: row(books.filter((b) => b.s === "kids"), "kids", 130),
  };
}

export function Home({ locale }: { locale: Locale }) {
  const d = dict(locale);
  const w = rows(locale);
  const run = (name: string, list: Book[], id?: string, tall?: boolean) => {
    const s = shelves.find((x) => x.id === id);
    return (
      <section className="run" data-mark>
        <h2>
          {s ? (
            <Link href={href(locale, `/shelf/${s.id}`)}>
              {s.name[locale]} <span>{d.books(s.withoutMature)}</span>
            </Link>
          ) : (
            name
          )}
        </h2>
        <Row books={list} locale={locale} label={s?.name[locale] ?? name} tall={tall} />
      </section>
    );
  };
  return (
    <main id="books">
      <script dangerouslySetInnerHTML={{ __html: openingScript }} />
      <h1 className="sr-only">{d.metaTitle}</h1>
      <Stage books={w.first} locale={locale} label={d.latest} />
      <p className="say">{d.tagline}</p>
      {run(d.arabic, w.arabic, undefined, true)}
      {run("", w.thriller, "thriller")}
      {run("", w.fiction, "fiction")}
      <Ask locale={locale} />
      {run(d.french, w.french, undefined, true)}
      {run("", w.business, "business")}
      {run("", w.kids, "kids")}
      <AllShelves locale={locale} />
    </main>
  );
}

/** Every shelf by name. Each one shows its colour, and a few of its books, when you reach for it. */
function AllShelves({ locale }: { locale: Locale }) {
  const d = dict(locale);
  return (
    <nav id="all" className="all" aria-labelledby="all-title" data-mark>
      <h2 id="all-title">{d.allShelves}</h2>
      <ul>
        {shelves.map((s) => (
          <li key={s.id}>
            <Link href={href(locale, `/shelf/${s.id}`)} style={{ "--g": s.ground } as CSSProperties}>
              <span>{s.name[locale]}</span>
              <small>{s.withoutMature}</small>
              <span className="all-pics" aria-hidden="true">
                {pick(onShelf(s.id, locale).filter((b) => polite(b) && b.p), `all${s.id}`, 4).map((b) => (
                  <span key={b.i}>
                    <Front book={b} />
                  </span>
                ))}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
