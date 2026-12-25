"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Locale, View } from "@/lib/types";
import { dict } from "@/lib/i18n";
import { watchKeys } from "@/lib/layers";
import { sheets } from "@/lib/sheets";
import { list, view } from "@/lib/store";
import { show } from "@/lib/turn";
import { CoversIcon, Glass, ListIcon, ShelfIcon } from "./icons";

const ICONS = { covers: CoversIcon, shelf: ShelfIcon, list: ListIcon };

/** Always within reach of a thumb: how to see the books, search, and the visitor's list. */
export function Dock({ locale }: { locale: Locale }) {
  const d = dict(locale);
  const count = list.use().length;
  // Only a single shelf can also be read as a plain list.
  const views: View[] = /\/shelf\//.test(usePathname()) ? ["covers", "shelf", "list"] : ["covers", "shelf"];
  const chosen = view.use();
  const [asked, setAsked] = useState<View | null>(null);
  const wanted = asked ?? chosen;
  const now = views.includes(wanted) ? wanted : "covers";
  useEffect(watchKeys, []);

  // The switch answers first. The books start moving in the next frame.
  const pick = (v: View) => {
    setAsked(v);
    requestAnimationFrame(() =>
      setTimeout(() => {
        show(v);
        setAsked(null);
      }),
    );
  };

  return (
    <nav id="dock" className="dock" aria-label={d.view}>
      <div className="dock-views" role="group" aria-label={d.view} style={{ "--n": views.length, "--at": views.indexOf(now) } as React.CSSProperties}>
        {views.map((v) => {
          const Icon = ICONS[v];
          return (
            <button key={v} type="button" aria-pressed={v === now} onClick={() => pick(v)}>
              <Icon />
              <span>{d.views[v]}</span>
            </button>
          );
        })}
      </div>
      <button type="button" className="dock-btn" onClick={() => sheets.search()} aria-label={d.search}>
        <Glass />
      </button>
      <button type="button" className="dock-btn dock-list" onClick={() => sheets.list()}>
        <span className="dock-word">{d.myList}</span>{" "}
        <b key={count} data-full={count > 0 || undefined}>
          {count}
        </b>
      </button>
    </nav>
  );
}
