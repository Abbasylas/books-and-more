import { Fragment, type CSSProperties } from "react";
import type { Book, Locale } from "@/lib/types";
import { LAYOUTS } from "@/lib/types";
import { dict, href } from "@/lib/i18n";

/** Arabic books, and Japanese ones, are bound on the right. */
const boundRight = (b: Book) => b.l === "ar" || b.l === "ja";

export const bookName = (b: Book, locale: Locale) => (b.a ? dict(locale).bookBy(b.t, b.a) : b.t);

/** Lines broken at build time. The space keeps them apart as words for anything reading the text. */
function Lines({ of }: { of: string[] }) {
  return of.map((line, n) => (
    <Fragment key={n}>
      {n > 0 && <br />}
      {`${line} `}
    </Fragment>
  ));
}

function bookVars(b: Book): CSSProperties {
  const [back, text, accent, onAccent] = b.k;
  return { "--w": b.w, "--h": b.h, "--g": b.g, "--b": back, "--t": text, "--a": accent, "--at": onAccent } as CSSProperties;
}

/** What is printed on the front: the shop's picture, Open Library's, or a cover we set. */
export function Front({ book, eager, large }: { book: Book; eager?: boolean; large?: boolean }) {
  const load = eager ? ({ loading: "eager", fetchPriority: large ? "high" : "auto" } as const) : ({ loading: "lazy" } as const);
  const picture = book.o ? `https://covers.openlibrary.org/b/id/${book.o}-L.jpg` : book.p ? `/covers/${large && book.p === 1 ? "large/" : ""}${book.i}.webp` : null;
  return (
    <>
      {(!picture || book.o) && (
        <span className={`set set-${book.y}`} style={{ "--cs": book.c[0] } as CSSProperties}>
          <span className="set-t">
            <Lines of={book.c[1]} />
          </span>
          {book.a && <span className="set-a">{book.a}</span>}
        </span>
      )}
      {/* Plain images: the files are already the right size, and Open Library asks to be loaded directly. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {picture && <img src={picture} alt="" width={300} height={450} decoding="async" {...load} />}
    </>
  );
}

/**
 * One book, drawn as a flat projection. A single number, --turn, says how far
 * it is turned: 0 is the cover, 90 the spine, below 0 the edge of the pages.
 */
export function Thing({ book, eager, large, solid }: { book: Book; eager?: boolean; large?: boolean; solid?: boolean }) {
  const [size, lines, author, foot] = book.f;
  return (
    <span className={`o${boundRight(book) ? " o-right" : ""}`} data-o lang={book.l} style={bookVars(book)}>
      {solid && <span className="o-pages" />}
      <span className={`o-spine y-${LAYOUTS[book.y]}`} style={{ "--fs": size, "--foot": foot } as CSSProperties}>
        <span className="strip">
          <span className="strip-t">
            <Lines of={lines} />
          </span>
          {author ? <span className="strip-a">{book.a}</span> : null}
        </span>
      </span>
      <span className="o-cover">
        <Front book={book} eager={eager} large={large} />
      </span>
    </span>
  );
}

/** A book in a row or on a page of them, standing on its own colour. */
export function Tile({ book, locale, big, eager }: { book: Book; locale: Locale; big?: boolean; eager?: boolean }) {
  return (
    <li className={`bk${big ? " bk-big" : ""}`} style={{ "--w": book.w, "--h": book.h, "--g": book.g } as CSSProperties}>
      <i className="g" />
      <a href={href(locale, `/book/${book.i}`)} data-b={book.i} lang={book.l} aria-label={bookName(book, locale)}>
        <Thing book={book} large={big} eager={eager} />
      </a>
    </li>
  );
}
