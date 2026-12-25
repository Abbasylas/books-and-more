"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, type MouseEvent } from "react";
import type { Locale } from "@/lib/types";
import { dict, href } from "@/lib/i18n";
import { watchLayers } from "@/lib/layers";
import { sheets } from "@/lib/sheets";
import { list } from "@/lib/store";
import { BackButton } from "./BackButton";
import { Bag, Glass, Menu } from "./icons";
import { LanguageLink } from "./LanguageLink";
import { Mark } from "./Mark";

/** Always at the top: back, home, every way into the books, search and the list. */
export function NavBar({ locale, name }: { locale: Locale; name: string }) {
  const d = dict(locale);
  const path = usePathname();
  const count = list.use().length;
  useEffect(watchLayers, []);

  const here = (to: string) => (path === href(locale, to) ? ("page" as const) : undefined);
  const inside = /\/(categories|shelf|theme)(\/|$)/.test(path) && !/\/theme\/arabic/.test(path);
  // Without scripts these are ordinary links to the page with every category.
  const menu = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    sheets.menu();
  };

  return (
    <header className="nav">
      <a href="#books" className="skip">
        {d.skip}
      </a>
      <BackButton locale={locale} />
      <Link href={href(locale, "/")} aria-label={d.home} aria-current={here("/")} className="nav-name">
        <Mark />
        <span lang="en">{name}</span>
      </Link>
      <nav className="nav-links" aria-label={d.mainMenu}>
        <Link href={href(locale, "/")} aria-current={here("/")}>
          {d.homeWord}
        </Link>
        <a href={href(locale, "/categories")} aria-haspopup="dialog" data-on={inside || undefined} onClick={menu}>
          {d.categories}
          <svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.400" aria-hidden="true">
            <path d="m1.500 4 4.500 4.500L10.500 4" />
          </svg>
        </a>
        <Link href={href(locale, "/theme/arabic")} aria-current={here("/theme/arabic")}>
          {d.arabic}
        </Link>
        <Link href={href(locale, "/how-to-order")} aria-current={here("/how-to-order")}>
          {d.howToOrder}
        </Link>
      </nav>
      <div className="nav-tools">
        <LanguageLink locale={locale} className="nav-lang">
          {d.otherLanguage}
        </LanguageLink>
        <button type="button" className="nav-find" onClick={() => sheets.search()} aria-label={d.search}>
          <Glass />
          <span aria-hidden="true">{d.searchWord}</span>
        </button>
        <button type="button" className="nav-list" onClick={() => sheets.list()} aria-label={`${d.myList}, ${count}`}>
          <Bag />
          <span aria-hidden="true">{d.myList}</span>
          <b key={count} data-full={count > 0 || undefined} aria-hidden="true">
            {count}
          </b>
        </button>
        <a href={href(locale, "/categories")} className="nav-menu" aria-haspopup="dialog" aria-label={d.menu} onClick={menu}>
          <Menu />
        </a>
      </div>
    </header>
  );
}
