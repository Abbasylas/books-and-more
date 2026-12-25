import type { ReactNode } from "react";
import { fonts } from "@/app/fonts";
import { shelves } from "@/lib/books";
import { dict } from "@/lib/i18n";
import { INSTAGRAM, WHATSAPP } from "@/lib/shop";
import { viewScript } from "@/lib/boot";
import type { Locale } from "@/lib/types";
import { Detail } from "./Detail";
import { Dock } from "./Dock";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { ListSheet } from "./ListSheet";
import { SearchSheet } from "./SearchSheet";

export function Shell({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    <html lang={locale} dir={dict(locale).dir} className={fonts} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: viewScript }} />
        <div id="site">
          <Header locale={locale} />
          {children}
          <Footer locale={locale} />
        </div>
        <Dock locale={locale} />
        <SearchSheet locale={locale} shelves={shelves.map((s) => ({ id: s.id, name: s.name[locale], ground: s.ground }))} />
        <Detail locale={locale} />
        <ListSheet locale={locale} number={WHATSAPP.e164} dm={INSTAGRAM.dm} />
      </body>
    </html>
  );
}
