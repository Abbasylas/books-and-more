import Link from "next/link";
import type { Locale } from "@/lib/types";
import { dict, href } from "@/lib/i18n";
import { NAME } from "@/lib/shop";
import { LanguageLink } from "./LanguageLink";

/** The open book from the shop's logo. */
function Mark() {
  const page = "M421.500 284C410 268 392 257 372 247L303 213V408L396 446C408 450 417 456 421.500 466";
  return (
    <svg viewBox="240 200 363 312" className="w-9" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="20" strokeLinejoin="round">
        <path d={page} />
        <path d={page} transform="matrix(-1 0 0 1 843 0)" />
        <path d="M421.500 284V466" />
      </g>
      <path fill="currentColor" d="M248 262H272V466H571V262H595V492H446C445 502 435 508 421.500 508S398 502 397 492H248Z" />
    </svg>
  );
}

export function Header({ locale }: { locale: Locale }) {
  const d = dict(locale);
  return (
    <header className="head">
      <a href="#books" className="skip">
        {d.skip}
      </a>
      <Link href={href(locale, "/")} aria-label={d.home} className="head-name">
        <Mark />
        <span lang="en">{NAME}</span>
      </Link>
      <Link href={href(locale, "/#all")}>{d.shelves}</Link>
      <Link href={href(locale, "/how-to-order")} className="head-wide">
        {d.howToOrder}
      </Link>
      <LanguageLink locale={locale}>{d.otherLanguage}</LanguageLink>
    </header>
  );
}
