"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import type { Book, Locale, View } from "@/lib/types";
import { dict } from "@/lib/i18n";
import { aboutBook, loadAll, register } from "@/lib/registry";
import { adult, view } from "@/lib/store";
import { show, travel } from "@/lib/turn";
import { useAlong } from "@/lib/useAlong";
import { AdultSwitch } from "./AdultSwitch";
import { Tile } from "./Book";
import { ListIcon, ShelfIcon } from "./icons";

const ICONS = { shelf: ShelfIcon, list: ListIcon };
const byColour = (a: Book, b: Book) => (a.u ?? 999) - (b.u ?? 999);

/** What else belongs here once adult titles are switched on: a whole category, or named books. */
type More = { shelf?: string; ids?: string[]; hidden: number };

/** A page of books, standing on shelves or laid out as a list. */
export function ShelfView({ books, more, locale, name, ground }: { books: Book[]; more: More; locale: Locale; name: string; ground: string }) {
  const d = dict(locale);
  const grown = adult.use();
  const [lang, setLang] = useState("");
  const [everything, setEverything] = useState<Book[] | null>(null);
  const { hidden } = more;

  useEffect(() => {
    if (!grown || !hidden || everything) return;
    let on = true;
    loadAll()
      .then((all) => {
        const mine = all.filter((b) => (more.ids ? more.ids.includes(b.i) : b.s === more.shelf)).sort(byColour);
        return Promise.all(mine.map(async (b) => ({ ...b, x: await aboutBook(b.i, locale) })));
      })
      .then(
        (mine) => {
          const first = (b: Book) => locale === "ar" && b.l === "ar";
          if (on) setEverything([...mine.filter(first), ...mine.filter((b) => !first(b))]);
        },
        () => {},
      );
    return () => {
      on = false;
    };
  }, [grown, hidden, everything, more, locale]);

  const pool = grown && everything ? everything : books;
  const languages = useMemo(() => [...new Set(pool.map((b) => b.l))], [pool]);
  const picked = languages.includes(lang) ? lang : "";
  const shown = useMemo(() => (picked ? pool.filter((b) => b.l === picked) : pool), [pool, picked]);
  register(shown);
  const grid = useAlong<HTMLUListElement>(shown);

  return (
    <>
      <section className="cap" style={{ "--flood": ground } as CSSProperties}>
        <h1>{name}</h1>
        <p role="status">{d.books(shown.length)}</p>
      </section>
      <div className="tools">
        <ViewSwitch locale={locale} />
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
      <div id="books" data-mark>
        <ul ref={grid} className="books" data-row aria-label={`${name}, ${d.books(shown.length)}`}>
          {shown.map((b, n) => (
            <Tile key={b.i} book={b} locale={locale} eager={n < 4} />
          ))}
        </ul>
      </div>
    </>
  );
}

const VIEWS: View[] = ["shelf", "list"];

function ViewSwitch({ locale }: { locale: Locale }) {
  const d = dict(locale);
  const chosen = view.use();
  const [asked, setAsked] = useState<View | null>(null);
  const now = asked ?? chosen;
  // The switch answers first. The books start moving in the next frame.
  const choose = (v: View) => {
    setAsked(v);
    requestAnimationFrame(() =>
      setTimeout(() => {
        show(v);
        setAsked(null);
      }),
    );
  };
  return (
    <div className="views" role="group" aria-label={d.view} data-at={now}>
      {VIEWS.map((v) => {
        const Icon = ICONS[v];
        return (
          <button key={v} type="button" aria-pressed={v === now} onClick={() => choose(v)}>
            <Icon />
            <span>{d.views[v]}</span>
          </button>
        );
      })}
    </div>
  );
}
