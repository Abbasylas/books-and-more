"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import type { Book, Locale } from "@/lib/types";
import { dict, href } from "@/lib/i18n";
import { loadAll, register } from "@/lib/registry";
import { adult, view } from "@/lib/store";
import { travel } from "@/lib/turn";
import { useAlong } from "@/lib/useAlong";
import { AddButton } from "./AddButton";
import { AdultSwitch } from "./AdultSwitch";
import { Tile } from "./Book";

const byColour = (a: Book, b: Book) => (a.u ?? 999) - (b.u ?? 999);

export function ShelfView({ id, books, hidden, locale, name, ground }: { id: string; books: Book[]; hidden: number; locale: Locale; name: string; ground: string }) {
  const d = dict(locale);
  const grown = adult.use();
  const listed = view.use() === "list";
  const [lang, setLang] = useState("");
  const [everything, setEverything] = useState<Book[] | null>(null);

  useEffect(() => {
    if (!grown || !hidden || everything) return;
    let on = true;
    loadAll().then(
      (all) => {
        const mine = all.filter((b) => b.s === id).sort(byColour);
        const first = (b: Book) => locale === "ar" && b.l === "ar";
        if (on) setEverything([...mine.filter(first), ...mine.filter((b) => !first(b))]);
      },
      () => {},
    );
    return () => {
      on = false;
    };
  }, [grown, hidden, everything, id, locale]);

  const pool = grown && everything ? everything : books;
  const languages = useMemo(() => [...new Set(pool.map((b) => b.l))], [pool]);
  const picked = languages.includes(lang) ? lang : "";
  const shown = useMemo(() => (picked ? pool.filter((b) => b.l === picked) : pool), [pool, picked]);
  register(shown);
  const label = `${name}, ${d.books(shown.length)}`;

  return (
    <>
      <section className="cap" style={{ "--flood": ground } as CSSProperties}>
        <h1>{name}</h1>
        <div className="cap-line">
          <p role="status">{d.books(shown.length)}</p>
          {languages.length > 1 && (
            <select aria-label={d.language} className="field" value={picked} onChange={(e) => travel(() => setLang(e.target.value), 420)}>
              <option value="">{d.everyLanguage}</option>
              {languages.map((l) => (
                <option key={l} value={l}>
                  {d.languages[l]}
                </option>
              ))}
            </select>
          )}
          {hidden > 0 && <AdultSwitch locale={locale} />}
        </div>
      </section>
      <div id="books" data-mark>
        {listed ? <Entries books={shown} locale={locale} label={label} /> : <Mosaic books={shown} locale={locale} label={label} />}
      </div>
    </>
  );
}

type Props = { books: Book[]; locale: Locale; label: string };

/** Colour blocks edge to edge, a few of them four times the size. */
function Mosaic({ books, locale, label }: Props) {
  const grid = useAlong<HTMLUListElement>(books);
  const big = useMemo(() => {
    const set = new Set<string>();
    let since = 7;
    for (const b of books) {
      if (since++ >= 10 && b.p === 1) {
        set.add(b.i);
        since = 0;
      }
    }
    return books.length > 12 ? set : new Set<string>();
  }, [books]);
  return (
    <ul ref={grid} className="mosaic" data-row aria-label={label}>
      {books.map((b, n) => (
        <Tile key={b.i} book={b} locale={locale} big={big.has(b.i)} eager={n < 7} />
      ))}
    </ul>
  );
}

/** The same shelf as plain text, by author. */
function Entries({ books, locale, label }: Props) {
  const d = dict(locale);
  const sorted = useMemo(() => {
    const name = (b: Book) => (b.l === "ar" ? (b.a ?? "") : ((b.a ?? "").split(/,|&/)[0].trim().split(" ").at(-1) ?? ""));
    const order = new Intl.Collator(locale, { sensitivity: "base" });
    return [...books].sort((a, b) => Number(!a.a) - Number(!b.a) || order.compare(name(a), name(b)) || (a.n ?? 0) - (b.n ?? 0) || order.compare(a.t, b.t));
  }, [books, locale]);
  return (
    <ul className="entries" aria-label={label}>
      {sorted.map((b) => (
        <li key={b.i}>
          <a href={href(locale, `/book/${b.i}`)} data-b={b.i} lang={b.l}>
            <bdi>{b.t}</bdi>
          </a>
          <span>{b.a && <bdi lang={b.l}>{b.a}</bdi>}</span>
          <span className="text-soft">
            {b.r && <bdi className="block">{b.n ? d.seriesPlace(b.n, b.r) : d.seriesOnly(b.r)}</bdi>}
            {d.languages[b.l]}
          </span>
          <AddButton book={b} locale={locale} row />
        </li>
      ))}
    </ul>
  );
}
