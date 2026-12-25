import type { CSSProperties } from "react";
import type { Book } from "@/lib/types";

/** Lines that each fill the width they are given. `height` is the whole block, in hundredths of that width. */
export function Lines({ height, lines }: { height: number; lines: [string, number][] }) {
  return lines.map(([line, size], n) => (
    <span key={n} className="ln" style={{ "--s": size, "--th": height } as CSSProperties}>
      <span style={{ "--n": n } as CSSProperties}>{`${line} `}</span>
    </span>
  ));
}

/** A title at full screen, each line behind its own edge so it can roll in and out. */
export function Title({ book, state = "on", as: H = "p", id }: { book: Book; state?: "on" | "past" | "next"; as?: "h1" | "h2" | "p"; id?: string }) {
  const [height, lines] = book.T;
  return (
    <H id={id} className={`big big-${state}`} lang={book.l} dir={book.l === "ar" ? "rtl" : "ltr"} style={{ "--th": height } as CSSProperties}>
      <Lines height={height} lines={lines} />
    </H>
  );
}
