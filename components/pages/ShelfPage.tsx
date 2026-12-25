import { calm, onShelf, shelves } from "@/lib/books";
import type { Locale } from "@/lib/types";
import { ShelfView } from "../ShelfView";

export function ShelfPage({ id, locale }: { id: string; locale: Locale }) {
  const shelf = shelves.find((s) => s.id === id)!;
  return (
    <main>
      <ShelfView id={id} books={onShelf(id, locale).filter(calm)} hidden={shelf.count - shelf.withoutMature} locale={locale} name={shelf.name[locale]} ground={shelf.ground} />
    </main>
  );
}
