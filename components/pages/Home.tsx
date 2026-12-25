import Link from "next/link";
import front from "@/data/front.json";
import say from "@/data/say.json";
import { byId, calm, inTheme, pick, shelves, themes, told } from "@/lib/books";
import { openingScript } from "@/lib/boot";
import { dict, href } from "@/lib/i18n";
import type { Book, Locale } from "@/lib/types";
import { Ask } from "../Ask";
import { CategoryGrid } from "../CategoryGrid";
import { Arrow } from "../icons";
import { Panel } from "../Panel";
import { Stage } from "../Stage";
import { Lines } from "../Title";

// The front of the shop keeps its language clean.
const polite = (b: Book) => calm(b) && !/\*|bullshit/i.test(b.t);

/** The way in: one book at a time, then the categories, then a few themes. The books themselves live on their own pages. */
export function Home({ locale }: { locale: Locale }) {
  const d = dict(locale);
  const first = front[locale].map((id) => byId.get(id)).filter((b) => b !== undefined && polite(b)) as Book[];
  const shown = front.categories.map((id) => shelves.find((s) => s.id === id)!);
  return (
    <main id="books">
      <script dangerouslySetInnerHTML={{ __html: openingScript }} />
      <h1 className="sr-only">{d.metaTitle}</h1>
      <Stage books={told(first, locale)} locale={locale} label={d.latest} />
      {(["narrow", "wide"] as const).map((size) => (
        <p key={size} className={`say say-${size}`}>
          <Lines height={say[locale][size].height} lines={say[locale][size].lines as [string, number][]} />
        </p>
      ))}
      <section className="part">
        <div className="part-top">
          <h2>{d.browse}</h2>
          <Link href={href(locale, "/categories")}>
            {d.allCategories}
            <Arrow />
          </Link>
        </div>
        <CategoryGrid kind="shelf" items={shown} locale={locale} />
      </section>
      {front.themes.map((id) => {
        const t = themes.find((x) => x.id === id)!;
        const all = inTheme(id).filter(polite);
        return <Panel key={id} title={t.name[locale]} to={`/theme/${id}`} count={t.withoutMature} ground={t.ground} books={told(pick(all, `home${id}`, 16), locale)} locale={locale} />;
      })}
      <Ask locale={locale} />
      <section className="part how">
        <h2>{d.orderTitle}</h2>
        <ol>
          {d.orderSteps.slice(0, 3).map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </section>
    </main>
  );
}
