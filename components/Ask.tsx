"use client";

import { useId, useRef, useState, type CSSProperties } from "react";
import type { Locale } from "@/lib/types";
import { dict } from "@/lib/i18n";
import { want } from "@/lib/store";

const arabic = /[\u0600-\u06ff]/;
/** Type on the blank cover, by how much there is to fit. */
const sizeFor = (n: number) => (n <= 7 ? 34 : n <= 14 ? 27 : n <= 26 ? 22 : n <= 48 ? 18 : 14);

/** A blank book. What you type is printed on its cover, and it goes on your list. */
export function Ask({ locale, start = "", title, text, heading: H = "h2" }: { locale: Locale; start?: string; title?: string; text?: string; heading?: "h1" | "h2" }) {
  const d = dict(locale);
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(start);
  const [added, setAdded] = useState("");
  const printed = value.trim();

  return (
    <section aria-labelledby={id} className="ask" data-mark>
      <div className="ask-book" aria-hidden="true">
        <span className="o" style={{ "--w": 34, "--h": 200, "--b": "#fff", "--t": "var(--color-ink)", "--a": "var(--color-ink)" } as CSSProperties} data-added={added ? true : undefined}>
          <span className="o-spine" />
          <span className="o-cover">
            <span className="set ask-front" lang={arabic.test(printed) ? "ar" : "en"} style={{ "--cs": sizeFor(printed.length) } as CSSProperties}>
              {printed}
            </span>
          </span>
        </span>
      </div>
      <div className="ask-text">
        <H id={id}>{title ?? d.askTitle}</H>
        <p>{text ?? d.askText}</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (added) return;
            const kept = want(value);
            if (kept) setAdded(kept);
            else input.current?.focus();
          }}
        >
          <label>
            <span>{d.askLabel}</span>
            <input
              ref={input}
              dir="auto"
              value={value}
              maxLength={140}
              enterKeyHint="done"
              autoComplete="off"
              onChange={(e) => {
                setAdded("");
                setValue(e.target.value);
              }}
            />
          </label>
          {added ? (
            <button type="button" className="btn btn-quiet" onClick={() => (setAdded(""), setValue(""), input.current?.focus())}>
              {d.askAnother}
            </button>
          ) : (
            <button type="submit" className="btn">
              {d.add}
            </button>
          )}
          <p role="status" className="empty:hidden">
            {added && d.askAdded(added)}
          </p>
        </form>
      </div>
    </section>
  );
}
