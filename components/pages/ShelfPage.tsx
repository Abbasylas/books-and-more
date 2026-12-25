import { calm, inTheme, onShelf, shelves, themes, told } from "@/lib/books";
import type { Locale } from "@/lib/types";
import { ShelfView } from "../ShelfView";

export function ShelfPage({ id, locale }: { id: string; locale: Locale }) {
  const shelf = shelves.find((s) => s.id === id)!;
  return (
    <main>
      <ShelfView books={told(onShelf(id, locale).filter(calm), locale)} more={{ shelf: id, hidden: shelf.count - shelf.withoutMature }} locale={locale} name={shelf.name[locale]} ground={shelf.ground} />
    </main>
  );
}

export function ThemePage({ id, locale }: { id: string; locale: Locale }) {
  const theme = themes.find((t) => t.id === id)!;
  const all = inTheme(id);
  return (
    <main>
      <ShelfView books={told(all.filter(calm), locale)} more={{ ids: all.map((b) => b.i), hidden: theme.count - theme.withoutMature }} locale={locale} name={theme.name[locale]} ground={theme.ground} />
    </main>
  );
}
