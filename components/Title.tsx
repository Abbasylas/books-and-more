import type { CSSProperties } from "react";
import type { Book } from "@/lib/types";

/** A title at full screen, each line behind its own edge so it can roll in and out. */
export function Title({ book, state = "on", as: H = "p", id }: { book: Book; state?: "on" | "past" | "next"; as?: "h1" | "h2" | "p"; id?: string }) {
  const [size, lines] = book.T;
  return (
    <H id={id} className={`big big-${state}`} lang={book.l} dir={book.l === "ar" ? "rtl" : "ltr"} style={{ "--ts": size } as CSSProperties}>
      {lines.map((line, n) => (
        <span key={n} className="ln">
          <span style={{ "--n": n } as CSSProperties}>{`${line} `}</span>
        </span>
      ))}
    </H>
  );
}
