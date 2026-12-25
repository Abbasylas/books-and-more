import type { CSSProperties } from "react";
import { shelves } from "@/lib/books";
import { dict } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export function OrderPage({ locale }: { locale: Locale }) {
  const d = dict(locale);
  return (
    <main id="books" className="order" style={{ "--flood": shelves.find((s) => s.id === "business")!.ground } as CSSProperties}>
      <h1>{d.orderTitle}</h1>
      {d.orderSteps.map((s) => (
        <p key={s}>{s}</p>
      ))}
    </main>
  );
}
