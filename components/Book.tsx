import { Fragment, type CSSProperties } from "react";
import type { Book, Locale } from "@/lib/types";
import { LAYOUTS } from "@/lib/types";
import { dict, href } from "@/lib/i18n";
import { AddButton } from "./AddButton";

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

/** The book's picture, if it has one. The front and the spine ask for the same file, so it loads once. */
function artOf(book: Book, eager?: boolean, sizes = "170px") {
  const load = eager ? ({ loading: "eager", fetchPriority: "high" } as const) : ({ loading: "lazy" } as const);
  const own = `/covers/${book.i}.webp`;
  if (book.o) return { src: `https://covers.openlibrary.org/b/id/${book.o}-L.jpg`, ...load };
  return book.p ? { srcSet: `${own} 360w, /covers/large/${book.i}.webp 720w`, sizes, src: own, ...load } : null;
}

/** What is printed on the front: the shop's picture, Open Library's, or a cover we set. */
export function Front({ book, eager, sizes }: { book: Book; eager?: boolean; sizes?: string }) {
  const art = artOf(book, eager, sizes);
  return (
    <>
      {(!art || book.o) && (
        <span className={`set set-${book.y}`} style={{ "--cs": book.c[0] } as CSSProperties}>
          <span className="set-t">
            <Lines of={book.c[1]} />
          </span>
          {book.a && <span className="set-a">{book.a}</span>}
        </span>
      )}
      {/* Plain images: the files are already the right size, and Open Library asks to be loaded directly. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {art && <img {...art} alt="" width={360} height={540} decoding="async" />}
    </>
  );
}

/**
 * One book, drawn as a flat projection. A single number, --turn, says how far
 * it is turned: 0 is the cover, 90 the spine, below 0 the edge of the pages.
 * `solid` books show their sides, so they get pages, and a spine: the cover's own
 * artwork carried round the edge, or type for the covers we set ourselves.
 */
export function Thing({ book, eager, sizes, solid }: { book: Book; eager?: boolean; sizes?: string; solid?: boolean }) {
  const [size, lines, author, foot] = book.f;
  return (
    <span className={`o${boundRight(book) ? " o-right" : ""}`} data-o lang={book.l} style={bookVars(book)}>
      {solid && <span className="o-pages" />}
      <span className={`o-spine y-${LAYOUTS[book.y]}`} style={{ "--fs": size, "--foot": foot } as CSSProperties}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {solid && book.p && <img {...artOf(book, eager, sizes)!} alt="" width={360} height={540} decoding="async" className="wrap" />}
        {solid && !book.p && (
          <span className="strip">
            <span className="strip-t">
              <Lines of={lines} />
            </span>
            {author ? <span className="strip-a">{book.a}</span> : null}
          </span>
        )}
      </span>
      <span className="o-cover">
        <Front book={book} eager={eager} sizes={sizes} />
      </span>
    </span>
  );
}

/** A book on a shelf: its cover on its own colour, the board under it, and a label that says what it is. */
export function Tile({ book, locale, eager }: { book: Book; locale: Locale; eager?: boolean }) {
  // Names keep their own direction, so a long one is cut at its end and not its beginning.
  const own = { lang: book.l, dir: book.l === "ar" ? "rtl" : "ltr" };
  return (
    <li className="bk" style={{ "--w": book.w, "--h": book.h, "--g": book.g } as CSSProperties}>
      <a href={href(locale, `/book/${book.i}`)} data-b={book.i} className="card">
        <span className="bay">
          <i className="g" />
          <Thing book={book} eager={eager} solid />
        </span>
        <span className="plate">
          <span className="plate-t" {...own}>
            {book.t}
          </span>{" "}
          {book.a && (
            <span className="plate-a" {...own}>
              {book.a}
            </span>
          )}{" "}
          {book.x && <span className="plate-x">{book.x}</span>}
        </span>
      </a>
      <AddButton book={book} locale={locale} small />
    </li>
  );
}
