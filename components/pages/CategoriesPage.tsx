import { shelves, themes } from "@/lib/books";
import { dict } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import { CategoryGrid } from "../CategoryGrid";

export function CategoriesPage({ locale }: { locale: Locale }) {
  const d = dict(locale);
  return (
    <main id="books" className="page">
      <h1>{d.categories}</h1>
      <CategoryGrid kind="shelf" items={shelves} locale={locale} />
      <h2>{d.themes}</h2>
      <CategoryGrid kind="theme" items={themes} locale={locale} />
    </main>
  );
}
