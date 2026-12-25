"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { Locale } from "@/lib/types";

/** The same page in the other language. A full load, since the document turns round. */
export function LanguageLink({ locale, className, children }: { locale: Locale; className?: string; children: ReactNode }) {
  const path = usePathname();
  const to = locale === "en" ? "ar" : "en";
  const bare = path.replace(/^\/ar(?=\/|$)/, "") || "/";
  return (
    <a href={to === "ar" ? `/ar${bare === "/" ? "" : bare}` : bare} hrefLang={to} lang={to} className={className}>
      {children}
    </a>
  );
}
