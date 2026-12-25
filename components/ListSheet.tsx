"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Locale } from "@/lib/types";
import { dict } from "@/lib/i18n";
import { orderMessage, whatsappLink } from "@/lib/message";
import { closeLayer, openLayer } from "@/lib/layers";
import { sheets } from "@/lib/sheets";
import { list, remove } from "@/lib/store";
import { Close, Instagram, WhatsApp } from "./icons";

/** The visitor's list, and the two ways to send it. */
export function ListSheet({ locale, number, dm }: { locale: Locale; number: string; dm: string }) {
  const d = dict(locale);
  const items = list.use();
  const sheet = useRef<HTMLDivElement>(null);
  const close = () => closeLayer(sheet.current!);
  const text = useRef<HTMLTextAreaElement>(null);
  const [city, setCity] = useState("");
  const [note, setNote] = useState("");
  const [copy, setCopy] = useState<"" | "done" | "blocked">("");
  const message = orderMessage(items, locale, city, note);

  useEffect(() => {
    sheets.list = () => {
      const el = sheet.current!;
      setCopy("");
      openLayer(el, () => closeLayer(el));
      el.focus({ preventScroll: true });
    };
  }, []);
  useEffect(() => {
    if (copy === "blocked") text.current?.select();
  }, [copy]);

  // The chat opens from the link itself, so no pop-up blocker gets in the way.
  const toInstagram = (e: React.MouseEvent) => {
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
          <h2 id="list-title">{d.myList}</h2>
          <button type="button" className="icon-btn" onClick={close} aria-label={d.closeList}>
            <Close />
          </button>
        </div>
        {items.length === 0 ? (
          <p className="max-w-[26ch] pb-6 text-[21px] leading-snug">{d.listEmpty}</p>
        ) : (
          <>
            <ul className="mb-6">
              {items.map((i) => (
                <li key={i.id} className="item">
                  <span className="item-pic" style={{ "--b": i.color } as CSSProperties}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {i.pic && <img src={i.pic} alt="" width={40} height={60} />}
                  </span>
                  <span className="min-w-0 flex-1" lang={i.lang}>
                    <span className="block text-[21px] font-black leading-[1.05]">
                      <bdi>{i.title}</bdi>
                    </span>
                    {i.wanted ? (
                      <span className="text-soft" lang={locale}>
                        {d.wanted}
                      </span>
                    ) : (
                      i.author && <bdi className="text-soft">{i.author}</bdi>
                    )}
                  </span>
                  <button type="button" className="icon-btn -me-2.5" onClick={() => remove(i.id)} aria-label={d.removeItem(i.title)}>
                    <Close />
                  </button>
                </li>
              ))}
            </ul>
            <label className="mb-4 block">
              <span className="mb-1 block">
                {d.city} <span className="text-soft">({d.optional})</span>
              </span>
              <input className="field" value={city} maxLength={60} autoComplete="address-level2" onChange={(e) => setCity(e.target.value)} />
            </label>
            <label className="block">
              <span className="mb-1 block">
                {d.note} <span className="text-soft">({d.optional})</span>
              </span>
              <textarea className="field" rows={2} value={note} maxLength={400} onChange={(e) => setNote(e.target.value)} />
            </label>
            <p className="mb-3 mt-5 text-soft">{d.confirms}</p>
            <div className="grid gap-2.5">
              <a className="btn" href={whatsappLink(number, message)} target="_blank" rel="noopener" data-send="whatsapp">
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
