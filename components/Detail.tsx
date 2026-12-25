"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Book, Locale } from "@/lib/types";
import { dict, href } from "@/lib/i18n";
import { closeLayer, openLayer } from "@/lib/layers";
import { fetchBook, lookup } from "@/lib/registry";
import { sheets } from "@/lib/sheets";
import { list } from "@/lib/store";
import { EASE, still, turnOf } from "@/lib/turn";
import { Arrow } from "./icons";
import { Solo } from "./Solo";

type Out = { book: Book; from: HTMLElement };

/** Where the book is on the page behind, and how much of the screen its colour covers there. */
function origin(from: HTMLElement, object: HTMLElement) {
  const own = from.querySelector<HTMLElement>("[data-o]");
  const r = (own ?? from).getBoundingClientRect();
  const bay = [".g", ".bay"].map((c) => from.querySelector(c)?.getBoundingClientRect()).find((b) => b?.width);
  const block = (!from.closest(".stage-row") && bay) || (own ?? from).getBoundingClientRect();
  // The first screen already has the book's colour and its title.
  const place = from.closest<HTMLElement>(".stage-row > li")?.style.getPropertyValue("--off");
  const staged = !!place && Math.abs(parseFloat(place)) < 0.5;
  const to = object.getBoundingClientRect();
  const side = (n: number) => `${Math.max(0, n).toFixed(1)}px`;
  return {
    seen: r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth,
    clip: `inset(${side(block.top)} ${side(innerWidth - block.right)} ${side(innerHeight - block.bottom)} ${side(block.left)})`,
    transform: `translate(${r.left + r.width / 2 - to.left - to.width / 2}px, ${r.top + r.height / 2 - to.top - to.height / 2}px) scale(${own ? r.height / to.height : 0.2})`,
    turn: own ? turnOf(own) : 0,
    own,
    staged,
  };
}

/** Opens a book from anywhere: its colour spreads over the page and the title rolls in. */
export function Detail({ locale }: { locale: Locale }) {
  const d = dict(locale);
  const count = list.use().length;
  const [out, setOut] = useState<Out | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const live = useRef<{ closing: boolean; title: string } | null>(null);
  const shut = useRef<(viaBack: boolean) => void>(() => {});

  const open = useCallback(
    async (from: HTMLElement, push = true) => {
      if (live.current) return;
      const id = from.dataset.b!;
      const book = lookup(id) ?? (await fetchBook(id));
      if (!book) {
        location.href = (from as HTMLAnchorElement).href;
        return;
      }
      live.current = { closing: false, title: document.title };
      if (push) history.pushState({ book: id }, "", href(locale, `/book/${id}`));
      document.title = `${book.t}${book.a ? `, ${book.a}` : ""}`;
      setOut({ book, from });
    },
    [locale],
  );

  const close = useCallback(
    (viaBack: boolean) => {
      const now = live.current;
      const el = root.current;
      if (!now || now.closing || !el || !out) return;
      now.closing = true;
      document.documentElement.style.removeProperty("background");
      if (!viaBack) history.back();
      const object = el.querySelector<HTMLElement>("[data-o]")!;
      const end = out.from.isConnected ? origin(out.from, object) : null;
      const done = () => {
        end?.own?.style.removeProperty("visibility");
        closeLayer(el);
        document.title = now.title;
        live.current = null;
        setOut(null);
        out.from.focus({ preventScroll: true });
      };
      if (still() || !end?.seen) {
        el.animate({ opacity: [1, 0] }, { duration: 160, fill: "forwards" }).finished.then(done);
        return;
      }
      const timing = { duration: 380, easing: "cubic-bezier(0.5, 0, 0.1, 1)", fill: "forwards" } as const;
      el.dataset.closing = "";
      if (end.staged) el.dataset.staged = "";
      else el.querySelector(".flood")!.animate({ clipPath: ["inset(0px 0px 0px 0px)", end.clip] }, timing);
      object
        .animate({ transform: ["none", end.transform], "--turn": [`${turnOf(object)}deg`, `${end.turn}deg`] }, timing)
        .finished.then(done);
    },
    [out],
  );

  // Any book on the page answers here.
  useEffect(() => {
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const el = (e.target as Element).closest?.<HTMLElement>("[data-b]");
      if (!el) return;
      e.preventDefault();
      open(el);
    };
    // Forward again, after Back put the book away.
    const forward = (e: PopStateEvent) => {
      const id = e.state?.book;
      if (!id || live.current) return;
      const el = [...document.querySelectorAll<HTMLElement>(`[data-b="${CSS.escape(id)}"]`)].find((n) => n.getClientRects().length);
      if (el) open(el, false);
      else location.reload();
    };
    window.addEventListener("popstate", forward);
    document.addEventListener("click", click);
    return () => {
      window.removeEventListener("popstate", forward);
      document.removeEventListener("click", click);
    };
  }, [open]);

  useLayoutEffect(() => {
    const el = root.current;
    if (!out || !el) return;
    delete el.dataset.closing;
    delete el.dataset.staged;
    el.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    openLayer(el, () => shut.current(false));
    el.scrollTop = 0;
    el.focus({ preventScroll: true });
    if (still()) {
      el.animate({ opacity: [0, 1] }, { duration: 160 });
      return;
    }
    const object = el.querySelector<HTMLElement>("[data-o]")!;
    const start = origin(out.from, object);
    if (start.own) start.own.style.visibility = "hidden";
    if (start.staged) el.dataset.staged = "";
    else el.querySelector(".flood")!.animate({ clipPath: [start.clip, "inset(0px 0px 0px 0px)"] }, { duration: 520, easing: EASE });
    object.animate({ transform: [start.transform, "none"], "--turn": [`${start.turn}deg`, `${turnOf(object)}deg`] }, { duration: 620, easing: EASE });
  }, [out]);

  // A browser that keeps room for a scrollbar shows it in the book's colour too.
  useEffect(() => {
    if (!out) return;
    const timer = setTimeout(() => !live.current?.closing && (document.documentElement.style.background = out.book.g), 540);
    return () => clearTimeout(timer);
  }, [out]);

  // A picture that doesn't arrive makes way for the plain cover under it.
  useEffect(() => {
    const hide = (img: HTMLImageElement) => (img.style.visibility = "hidden");
    const failed = (e: Event) => e.target instanceof HTMLImageElement && hide(e.target);
    document.querySelectorAll<HTMLImageElement>("[data-o] img").forEach((img) => img.complete && img.src && !img.naturalWidth && hide(img));
    document.addEventListener("error", failed, true);
    return () => document.removeEventListener("error", failed, true);
  }, []);

  useEffect(() => {
    shut.current = close;
    if (!out) return;
    // Closing a panel that was opened over the book is also a step back, but not from the book.
    const back = (e: PopStateEvent) => e.state?.book !== out.book.i && close(true);
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, [out, close]);

  return (
    <div ref={root} popover="manual" role="dialog" aria-modal="true" className="detail" tabIndex={-1} aria-labelledby="detail-title">
      {out && (
        <>
          <div className="flood" style={{ background: out.book.g }} />
          <div className="detail-top">
            <button type="button" className="back" onClick={() => close(false)}>
              <Arrow back />
              <span>{d.back}</span>
            </button>
            {count > 0 && (
              <button type="button" className="text-btn" onClick={() => sheets.list()}>
                {d.myList} <b>{count}</b>
              </button>
            )}
          </div>
          <Solo key={out.book.i} book={out.book} locale={locale} heading="h2" id="detail-title" />
        </>
      )}
    </div>
  );
}
