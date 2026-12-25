"use client";

import { useState, type ReactNode } from "react";
import { dict } from "@/lib/i18n";
import { latinDigits, readPhone } from "@/lib/phone";
import { findMe, mapLink, type Lost } from "@/lib/place";
import { delivery } from "@/lib/store";
import type { Delivery as Details, Locale } from "@/lib/types";
import { Close, Pin, Tick } from "./icons";

type Needed = "phone" | "city" | "address";
const NEEDED: Needed[] = ["phone", "city", "address"];
const missing = (v: Details, k: Needed) => (k === "phone" ? !readPhone(v.phone) : v[k].trim().length < 2);

/** The first thing the shop can't do without, or undefined when it is all there. */
export const firstMissing = (v: Details) => NEEDED.find((k) => missing(v, k));
export const fieldId = (k: Needed) => `order-${k}`;

/** Who to call and which door to knock on. `asked` is true once someone tried to send without it. */
export function Delivery({ locale, asked }: { locale: Locale; asked: boolean }) {
  const d = dict(locale);
  const v = delivery.use();
  const [left, setLeft] = useState<Partial<Record<Needed, boolean>>>({});
  const change = (part: Partial<Details>) => delivery.set({ ...delivery.read(), ...part });
  const wrong = (k: Needed) => missing(v, k) && (asked || (left[k] === true && v[k].trim() !== ""));

  const field = (k: Needed, label: string, hint: string, error: string, input: (common: object) => ReactNode) => (
    <div>
      <label htmlFor={fieldId(k)}>{label}</label>
      {input({
        id: fieldId(k),
        className: "field",
        required: true,
        value: v[k],
        "aria-invalid": wrong(k) || undefined,
        "aria-describedby": `${fieldId(k)}-hint`,
        onBlur: () => setLeft((l) => ({ ...l, [k]: true })),
        onChange: (e: { target: { value: string } }) => change({ [k]: k === "phone" ? latinDigits(e.target.value) : e.target.value }),
      })}
      <p id={`${fieldId(k)}-hint`} className={wrong(k) ? "hint hint-wrong" : "hint"}>
        {wrong(k) ? error : hint}
      </p>
    </div>
  );

  return (
    <fieldset className="delivery">
      <legend>{d.delivery}</legend>
      {field("phone", d.phone, d.phoneHint, v.phone.trim() ? d.phoneWrong : d.phoneMissing, (common) => (
        <input {...common} type="tel" inputMode="tel" autoComplete="tel" dir="ltr" maxLength={24} />
      ))}
      <Spot locale={locale} />
      {field("city", d.city, d.cityHint, d.cityMissing, (common) => (
        <input {...common} autoComplete="address-level2" maxLength={80} />
      ))}
      {field("address", d.address, d.addressHint, d.addressMissing, (common) => (
        <textarea {...common} rows={2} autoComplete="street-address" maxLength={300} />
      ))}
    </fieldset>
  );
}

/** The exact spot, from the phone itself. Without it the written address still works. */
function Spot({ locale }: { locale: Locale }) {
  const d = dict(locale);
  const { pin } = delivery.use();
  const [state, setState] = useState<"" | "looking" | Lost>("");
  const set = (next: Details["pin"]) => delivery.set({ ...delivery.read(), pin: next });

  const look = () => {
    if (state === "looking") return;
    setState("looking");
    findMe().then(
      (found) => {
        set(found);
        setState("");
      },
      (why: Lost) => setState(why),
    );
  };

  return (
    <div className="spot">
      {pin ? (
        <div className="spot-on">
          <Tick />
          <p>
            <strong>{d.pinAdded}</strong>
            <span>{d.pinWithin(pin.within)}</span>
            <a href={mapLink(pin)} target="_blank" rel="noopener" className="link">
              {d.pinCheck}
            </a>
          </p>
          <button type="button" className="icon-btn" onClick={() => set(null)} aria-label={d.pinRemove}>
            <Close />
          </button>
        </div>
      ) : (
        <button type="button" className="btn btn-quiet" onClick={look} aria-disabled={state === "looking" || undefined}>
          <Pin />
          {state === "looking" ? d.pinLooking : d.pinAdd}
        </button>
      )}
      <p role="status" className="hint">
        {pin ? <span className="sr-only">{d.pinAdded}</span> : state === "" ? d.pinHint : state === "looking" ? d.pinAllow : d.pinLost[state]}
      </p>
    </div>
  );
}
