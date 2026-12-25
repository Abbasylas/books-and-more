"use client";

import type { Locale } from "@/lib/types";
import { dict } from "@/lib/i18n";
import { adult } from "@/lib/store";

export function AdultSwitch({ locale, onChange }: { locale: Locale; onChange?: (on: boolean) => void }) {
  const on = adult.use();
  return (
    <label className="switch">
      <input type="checkbox" role="switch" checked={on} onChange={(e) => (onChange ? onChange(e.target.checked) : adult.set(e.target.checked))} />
      <i />
      {dict(locale).showAdult}
    </label>
  );
}
