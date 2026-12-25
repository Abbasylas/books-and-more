"use client";

import { useEffect, useRef, useState } from "react";
import type { Book, Locale } from "@/lib/types";
import { dict } from "@/lib/i18n";
import { aboutBook } from "@/lib/registry";
import { EASE, still, turnOf } from "@/lib/turn";
import { AddButton } from "./AddButton";
import { Thing } from "./Book";
import { Title } from "./Title";

/** One book over the whole screen, with everything we know about it and nothing we don't. */
export function Solo({ book, locale, heading, id }: { book: Book; locale: Locale; heading: "h1" | "h2"; id?: string }) {
  const d = dict(locale);
  return (
    <article className="solo" style={{ "--flood": book.g } as React.CSSProperties}>
      <Title book={book} as={heading} id={id} />
      <Turnable book={book} />
      <div className="solo-b">
        {book.a && (
          <p className="solo-a" lang={book.l}>
            <bdi>{book.a}</bdi>
          </p>
        )}
        <p className="solo-m">
          {book.r && (
            <span className="block">
              <bdi>{book.n ? d.seriesPlace(book.n, book.r) : d.seriesOnly(book.r)}</bdi>
            </span>
          )}
          {book.e && <span className="block">{d.editionLabel(book.e)}</span>}
          <span className="block">{d.languages[book.l]}</span>
        </p>
        <AddButton book={book} locale={locale} />
        <About book={book} locale={locale} />
        <p className="solo-note">{d.confirms}</p>
      </div>
    </article>
  );
}

/** What the book is about. A book opened from search didn't bring it along, so it is fetched. */
function About({ book, locale }: { book: Book; locale: Locale }) {
  const [text, setText] = useState(book.x ?? "");
  useEffect(() => {
    if (book.x) return;
    let on = true;
    aboutBook(book.i, locale).then((t) => on && t && setText(t));
    return () => {
      on = false;
    };
  }, [book, locale]);
  return <p className="solo-x">{text}</p>;
}

/** The book turns under a finger, and turns back when it is let go. */
function Turnable({ book }: { book: Book }) {
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; turn: number; moved: boolean } | null>(null);
  const object = () => box.current!.querySelector<HTMLElement>("[data-o]")!;
  const way = book.l === "ar" || book.l === "ja" ? -1 : 1;

  const settle = (to: string, duration: number) => {
    const o = object();
    const from = turnOf(o);
    o.style.setProperty("--turn", to);
    if (!still()) o.animate({ "--turn": [`${from}deg`, `${turnOf(o)}deg`] }, { duration, easing: EASE });
  };

  return (
    <div
      ref={box}
      className={`solo-o${book.p === 2 && !book.o ? " solo-rough" : ""}`}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        drag.current = { x: e.clientX, turn: turnOf(object()), moved: false };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const now = drag.current;
        if (!now) return;
        const by = e.clientX - now.x;
        if (Math.abs(by) > 5) now.moved = true;
        if (now.moved) object().style.setProperty("--turn", `${Math.max(-70, Math.min(90, now.turn + by * 0.55 * way))}deg`);
      }}
      onPointerUp={() => {
        const now = drag.current;
        drag.current = null;
        if (!now) return;
        // A tap turns it to the side, and another brings the cover back.
        if (!now.moved) settle(turnOf(object()) > 50 ? "" : "62deg", 520);
        else settle("", 700);
      }}
      onPointerCancel={() => {
        if (drag.current) settle("", 500);
        drag.current = null;
      }}
      aria-hidden="true"
    >
      <Thing book={book} eager sizes="(min-width: 900px) 460px, 300px" solid />
    </div>
  );
}
