import type { ListItem, Locale } from "./types.ts";
import { dict } from "./i18n.ts";

/** The order, as the shop will read it in the chat. */
export function orderMessage(items: ListItem[], locale: Locale, city = "", note = "") {
  const d = dict(locale);
  const books = items.filter((i) => !i.wanted);
  const wanted = items.filter((i) => i.wanted);
  const lines: string[] = [];
  if (books.length) {
    lines.push(d.msgHello);
    books.forEach((b, n) => {
      const comma = b.lang === "ar" ? "، " : ", ";
      lines.push(`${n + 1}. ${b.title}${b.author ? comma + b.author : ""}`);
    });
  }
  if (wanted.length === 1) lines.push(`${books.length ? d.msgFind : d.msgFindOnly} ${wanted[0].title}`);
  else if (wanted.length) {
    lines.push(books.length ? d.msgFind : d.msgFindOnly);
    wanted.forEach((w) => lines.push(`- ${w.title}`));
  }
  if (city.trim()) lines.push(`${d.msgCity} ${city.trim()}`);
  if (note.trim()) lines.push(`${d.msgNote} ${note.trim()}`);
  return lines.join("\n");
}

export const whatsappLink = (number: string, message: string) => `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
