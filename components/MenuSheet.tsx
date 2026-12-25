"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { Locale } from "@/lib/types";
import { dict, href } from "@/lib/i18n";
import { closeLayer, openLayer } from "@/lib/layers";
import { sheets } from "@/lib/sheets";
import { Arrow } from "./icons";
import { LanguageLink } from "./LanguageLink";

export type MenuLink = { id: string; name: string; ground: string; count: number };

/** Every way into the books. The whole screen on a phone, a panel under the bar on a computer. */
export function MenuSheet({ locale, shelves, themes }: { locale: Locale; shelves: MenuLink[]; themes: MenuLink[] }) {
  const d = dict(locale);
  const sheet = useRef<HTMLDivElement>(null);
  const close = () => closeLayer(sheet.current!);
  useEffect(() => {
    sheets.menu = () => {
      const el = sheet.current!;
      openLayer(el, () => closeLayer(el), { step: true });
      el.focus({ preventScroll: true });
    };
  }, []);
  const group = (title: string, kind: "shelf" | "theme", links: MenuLink[]) => (
    <section>
      <h2>{title}</h2>
      <ul className={`menu-${kind}`}>
        {links.map((l) => (
          <li key={l.id}>
            <a href={href(locale, `/${kind}/${l.id}`)} style={{ "--g": l.ground } as CSSProperties}>
              <span>{l.name}</span>
              <small>{l.count}</small>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
  return (
    <div ref={sheet} popover="manual" role="dialog" aria-modal="true" tabIndex={-1} className="menu" aria-label={d.menu}>
      <div className="sheet-out" onClick={close} />
      <div className="menu-in">
        <button type="button" className="back" onClick={close}>
          <Arrow back />
          <span>{d.back}</span>
        </button>
        <ul className="menu-pages">
          <li>
            <a href={href(locale, "/")}>{d.homeWord}</a>
          </li>
          <li>
            <a href={href(locale, "/how-to-order")}>{d.howToOrder}</a>
          </li>
          <li>
            <LanguageLink locale={locale}>{d.otherLanguage}</LanguageLink>
          </li>
        </ul>
        {group(d.categories, "shelf", shelves)}
        {group(d.themes, "theme", themes)}
      </div>
    </div>
  );
}
