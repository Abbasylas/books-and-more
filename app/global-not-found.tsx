import "@/app/globals.css";
import type { Metadata } from "next";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { Ask } from "@/components/Ask";
import { dict } from "@/lib/i18n";
import { NAME } from "@/lib/shop";

const d = dict("en");
export const metadata: Metadata = { title: `${d.notFoundTitle}, ${NAME}`, robots: { index: false } };

export default function NotFound() {
  return (
    <Shell locale="en">
      <main id="books">
        <Ask locale="en" title={d.notFoundTitle} text={d.notFoundText} heading="h1" />
        <p className="p-[var(--gutter)]">
          <Link href="/" className="link text-btn">
            {d.backHome}
          </Link>
        </p>
      </main>
    </Shell>
  );
}
