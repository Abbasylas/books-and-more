"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Locale } from "@/lib/types";
import { dict } from "@/lib/i18n";
import { orderMessage, whatsappLink } from "@/lib/message";
import { closeLayer, openLayer } from "@/lib/layers";
import { sheets } from "@/lib/sheets";
import { delivery, list, remove } from "@/lib/store";
import { Delivery, fieldId, firstMissing } from "./Delivery";
import { Arrow, Close, Instagram, WhatsApp } from "./icons";

/** The visitor's list, and the two ways to send it. */
export function ListSheet({ locale, number, dm }: { locale: Locale; number: string; dm: string }) {
  const d = dict(locale);
  const items = list.use();
  const sheet = useRef<HTMLDivElement>(null);
  const close = () => closeLayer(sheet.current!);
  const text = useRef<HTMLTextAreaElement>(null);
  const to = delivery.use();
  const books = items.some((i) => !i.wanted);
  const [asked, setAsked] = useState(false);
  const [copy, setCopy] = useState<"" | "done" | "blocked">("");
  const message = orderMessage(items, locale, to);

  useEffect(() => {
    sheets.list = () => {
      const el = sheet.current!;
      setCopy("");
      openLayer(el, () => closeLayer(el), { step: true });
      el.focus({ preventScroll: true });
    };
  }, []);
  useEffect(() => {
    if (copy === "blocked") text.current?.select();
  }, [copy]);

  /** Stops an order the shop couldn't deliver, and goes to what is missing. */
  const ready = (e: React.MouseEvent) => {
    const gap = books ? firstMissing(delivery.read()) : undefined;
    setAsked(!!gap);
    if (!gap) return true;
    e.preventDefault();
    document.getElementById(fieldId(gap))?.focus();
    return false;
  };

  // The chat opens from the link itself, so no pop-up blocker gets in the way.
  const toInstagram = (e: React.MouseEvent) => {
    if (!ready(e)) return;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(message).then(
        () => setCopy("done"),
        () => setCopy("blocked"),
      );
    } else {
      e.preventDefault();
      setCopy("blocked");
    }
  };

  return (
    <div ref={sheet} popover="manual" role="dialog" aria-modal="true" tabIndex={-1} className="sheet" aria-labelledby="list-title">
      <div className="sheet-out" onClick={close} />
      <div className="sheet-in">
        <div className="sheet-top">
          <button type="button" className="back" onClick={close}>
            <Arrow back />
            <span>{d.back}</span>
          </button>
          <h2 id="list-title">{d.myList}</h2>
        </div>
        {items.length === 0 ? (
          <p className="max-w-[26ch] pb-6 text-[21px] leading-snug">{d.listEmpty}</p>
        ) : (
          <>
            <ul className="items">
              {items.map((i) => (
                <li key={i.id} className={`item${i.wanted ? " item-wanted" : ""}`} style={{ "--g": i.ground ?? "#ffd43b", "--b": i.color } as CSSProperties}>
                  <span className="item-pic" lang={i.lang}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {i.pic ? <img src={i.pic} alt="" width={72} height={108} /> : <span aria-hidden="true">{i.title}</span>}
                  </span>
                  <span className="item-t" lang={i.lang}>
                    <strong>
                      <bdi>{i.title}</bdi>
                    </strong>
                    {i.wanted ? <span lang={locale}>{d.wanted}</span> : i.author && <bdi>{i.author}</bdi>}
                  </span>
                  <button type="button" className="icon-btn" onClick={() => remove(i.id)} aria-label={d.removeItem(i.title)}>
                    <Close />
                  </button>
                </li>
              ))}
            </ul>
            {books && <Delivery locale={locale} asked={asked} />}
            <label className="block">
              <span className="mb-1 block">
                {d.note} <span className="text-soft">({d.optional})</span>
              </span>
              <textarea className="field" rows={2} value={to.note} maxLength={400} onChange={(e) => delivery.set({ ...to, note: e.target.value })} />
            </label>
            <p className="mb-3 mt-5 text-soft">
              {books && `${d.detailsUse} `}
              {d.confirms}
            </p>
            <p role="note" className="mb-3 font-bold">
              {d.concept}
            </p>
            <div className="grid gap-2.5">
              <a className="btn" href={whatsappLink(number, message)} target="_blank" rel="noopener" onClick={ready} data-send="whatsapp">
                <WhatsApp />
                {d.sendWhatsApp}
              </a>
              <a className="btn btn-quiet" href={dm} target="_blank" rel="noopener" onClick={toInstagram} data-send="instagram">
                <Instagram />
                {d.sendInstagram}
              </a>
            </div>
            <p role="status" className="mt-3 empty:hidden">
              {copy === "done" ? d.copied : copy === "blocked" ? d.copyFailed : ""}
            </p>
            {copy === "blocked" && (
              <>
                <textarea ref={text} className="field mt-2" rows={6} readOnly value={message} aria-label={d.orderText} dir="auto" />
                <a className="link text-btn mt-2" href={dm} target="_blank" rel="noopener">
                  {d.openChat}
                </a>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
