"use client";

import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { cameFromHere, markArrival } from "@/lib/back";
import { dict, href } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import { Arrow } from "./icons";

const never = () => () => {};

/** One step back. If the visitor arrived here directly, one level up instead. */
export function BackButton({ locale }: { locale: Locale }) {
  const d = dict(locale);
  const path = usePathname();
  const bare = path.replace(/^\/ar(?=\/|$)/, "") || "/";
  useEffect(markArrival, []);
  // On the home page there is only something to go back to once you have been elsewhere.
  const been = useSyncExternalStore(never, cameFromHere, () => false);
  if (bare === "/" && !been) return null;
  const up = /^\/(book|shelf|theme)\//.test(bare) ? "/categories" : "/";
  return (
    <a
      href={href(locale, up)}
      className="back"
      aria-label={d.back}
      onClick={(e) => {
        if (!cameFromHere()) return;
        e.preventDefault();
        history.back();
      }}
    >
      <Arrow back />
      <span>{d.back}</span>
    </a>
  );
}
