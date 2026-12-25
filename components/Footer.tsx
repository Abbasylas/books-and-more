import Link from "next/link";
import type { Locale } from "@/lib/types";
import { books } from "@/lib/books";
import { dict, href } from "@/lib/i18n";
import { INSTAGRAM, WHATSAPP } from "@/lib/shop";
import { Instagram, WhatsApp } from "./icons";

export function Footer({ locale }: { locale: Locale }) {
  const d = dict(locale);
  return (
    <footer className="foot">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.svg" width={168} height={168} alt="Books And More" loading="lazy" />
      <div className="foot-reach">
        <a href={`https://wa.me/${WHATSAPP.e164}`} target="_blank" rel="noopener">
          <WhatsApp />
          <bdi dir="ltr">{WHATSAPP.display}</bdi>
        </a>
        <a href={INSTAGRAM.url} target="_blank" rel="noopener">
          <Instagram />
          <bdi dir="ltr">{INSTAGRAM.handle}</bdi>
        </a>
      </div>
      <div className="foot-small">
        <p>{d.footerLine}</p>
        <Link href={href(locale, "/categories")}>{d.allCategories}</Link>
        <Link href={href(locale, "/how-to-order")}>{d.howToOrder}</Link>
        {books.some((b) => b.o) && (
          <p>
            {d.footerCovers}{" "}
            <a className="link" href="https://openlibrary.org" rel="noopener">
              Open Library
            </a>
          </p>
        )}
      </div>
    </footer>
  );
}
