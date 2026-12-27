import type { ReactNode } from "react";
import { fonts } from "@/app/fonts";
import { shelves, themes } from "@/lib/books";
import { dict } from "@/lib/i18n";
import { INSTAGRAM, NAME, WHATSAPP } from "@/lib/shop";
import { viewScript } from "@/lib/boot";
import type { Locale, Shelf } from "@/lib/types";
import { Detail } from "./Detail";
import { Footer } from "./Footer";
import { ListSheet } from "./ListSheet";
import { MenuSheet } from "./MenuSheet";
import { NavBar } from "./NavBar";
import { SearchSheet } from "./SearchSheet";

export function Shell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const link = (s: Shelf) => ({ id: s.id, name: s.name[locale], ground: s.ground, count: s.withoutMature });
  return (
    <html lang={locale} dir={dict(locale).dir} className={fonts} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: viewScript }} />
        <div id="site">
          <p role="note" style={{ margin: 0, padding: "10px 16px", background: "#1b1b1b", color: "#fff", font: "500 14px/1.45 system-ui, sans-serif", textAlign: "center" }}>
            {dict(locale).concept}
          </p>
          <NavBar locale={locale} name={NAME} />
          {children}
          <Footer locale={locale} />
        </div>
        <MenuSheet locale={locale} shelves={shelves.map(link)} themes={themes.map(link)} />
        <SearchSheet locale={locale} shelves={[...shelves.map((s) => ({ ...link(s), to: `/shelf/${s.id}` })), ...themes.map((t) => ({ ...link(t), to: `/theme/${t.id}` }))]} />
        <Detail locale={locale} />
        <ListSheet locale={locale} number={WHATSAPP.e164} dm={INSTAGRAM.dm} />
      </body>
    </html>
  );
}
