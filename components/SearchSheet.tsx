"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { Book, Locale } from "@/lib/types";
import { dict, href } from "@/lib/i18n";
import { closeLayer, covered, openLayer } from "@/lib/layers";
import { loadAll, register } from "@/lib/registry";
import { sheets } from "@/lib/sheets";
import { adult } from "@/lib/store";
import { useAlong } from "@/lib/useAlong";
import { AdultSwitch } from "./AdultSwitch";
import { Ask } from "./Ask";
import { Tile } from "./Book";
import { Arrow } from "./icons";

type Finder = (query: string, adult: boolean) => Book[];
let finder: Promise<Finder> | null = null;
const loadFinder = () =>
  (finder ??= Promise.all([loadAll(), import("@/lib/search")])
    .then(([books, { buildIndex, find }]) => {
      const map = new Map(books.map((b) => [b.i, b]));
      const index = buildIndex(books);
      return (q: string, a: boolean) => find(index, map, q, a);
    })
    .catch((e) => {
      finder = null;
      throw e;
    }));

type ShelfLink = { id: string; to: string; name: string; ground: string };

/** Search over the whole screen. Before anything is typed it offers the shelves. */
export function SearchSheet({ locale, shelves }: { locale: Locale; shelves: ShelfLink[] }) {
  const d = dict(locale);
  const grown = adult.use();
  const sheet = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [ready, setReady] = useState<{ run: Finder } | null>(null);
  const [failed, setFailed] = useState(false);
  const active = query.trim().length > 0;

  useEffect(() => {
    const open = () => {
      const el = sheet.current!;
      openLayer(el, () => closeLayer(el), { step: true });
      input.current?.focus({ preventScroll: true });
      input.current?.select();
      loadFinder().then(
        (run) => (setFailed(false), setReady({ run })),
        () => setFailed(true),
      );
    };
    sheets.search = open;
    const slash = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || (e.target as Element).closest("input, textarea, select") || covered()) return;
      e.preventDefault();
      open();
    };
    window.addEventListener("keydown", slash);
    return () => window.removeEventListener("keydown", slash);
  }, []);

  const results = useMemo(() => (active && ready ? ready.run(query, grown) : null), [active, ready, query, grown]);
  if (results) register(results);
  const grid = useAlong<HTMLUListElement>(results);

  return (
    <div ref={sheet} popover="manual" role="dialog" aria-modal="true" className="find" aria-label={d.search}>
      <form role="search" className="find-top" onSubmit={(e) => (e.preventDefault(), input.current?.blur())}>
        <button type="button" className="back" onClick={() => closeLayer(sheet.current!)}>
          <Arrow back />
          <span>{d.back}</span>
        </button>
        <input
          ref={input}
          type="search"
          value={query}
          placeholder={d.searchHint}
          aria-label={d.search}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="search"
          maxLength={100}
          onChange={(e) => setQuery(e.target.value)}
        />
      </form>
      {!active && (
        <ul className="find-shelves">
          {shelves.map((s) => (
            <li key={s.to}>
              <a href={href(locale, s.to)} style={{ "--g": s.ground } as CSSProperties}>
                {s.name}
              </a>
            </li>
          ))}
        </ul>
      )}
      {active && (
        <div className="find-line">
          <p role="status">{failed ? d.searchFailed : !results ? d.searching : results.length ? d.found(results.length) : ""}</p>
          {results && <AdultSwitch locale={locale} />}
        </div>
      )}
      {results && results.length > 0 && (
        <ul ref={grid} className="books" data-row aria-label={d.found(results.length)}>
          {results.map((b) => (
            <Tile key={b.i} book={b} locale={locale} />
          ))}
        </ul>
      )}
      {results?.length === 0 && <Ask key={query} locale={locale} start={query.trim()} title={d.nothingFound(query.trim())} />}
    </div>
  );
}
