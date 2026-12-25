import type { Delivery, ListItem, Locale } from "./types.ts";
import { dict } from "./i18n.ts";
import { readPhone } from "./phone.ts";
import { mapLink } from "./place.ts";

/** The order, as the shop will read it in the chat. */
export function orderMessage(items: ListItem[], locale: Locale, to: Partial<Delivery> = {}) {
  const d = dict(locale);
  const [phone, city, address, note] = [to.phone, to.city, to.address, to.note].map((v) => v?.trim() ?? "");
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
  // Nothing is brought to someone who only asks whether a book can be found.
  if (books.length) {
    // The mark in front keeps the number in order inside an Arabic message.
    if (phone) lines.push("", `${d.msgPhone} ${d.dir === "rtl" ? "\u200e" : ""}${readPhone(phone) ?? phone}`);
    if (city) lines.push(`${d.msgCity} ${city}`);
    if (address) lines.push(`${d.msgAddress} ${address}`);
    if (to.pin) lines.push(d.msgPin(to.pin.within), mapLink(to.pin));
  }
  if (note) lines.push(`${d.msgNote} ${note}`);
  return lines.join("\n");
}

export const whatsappLink = (number: string, message: string) => `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
