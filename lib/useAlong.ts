"use client";

import { useEffect, useRef } from "react";

const books = (row: Element) => [...row.querySelectorAll<HTMLElement>("[data-b]")];
const middle = (r: DOMRect) => r.left + r.width / 2;

/**
 * One Tab stop per shelf, then arrow keys: along the board, and up or down to
 * whatever book is nearest on the next one.
 */
export function useAlong<T extends HTMLElement>(contents: unknown) {
  const ref = useRef<T>(null);

  // A row with a marked gap opens there rather than at its start.
  useEffect(() => {
    const row = ref.current;
    const gap = row?.querySelector("[data-gap]");
    if (!row || !gap) return;
    const box = row.getBoundingClientRect();
    row.scrollLeft += middle(gap.getBoundingClientRect()) - (box.left + box.width / 2);
  }, []);

  useEffect(() => {
    const row = ref.current;
    if (!row) return;
    const all = books(row);
    const keep = all.find((b) => b === document.activeElement) ?? all[0];
    all.forEach((b) => (b.tabIndex = b === keep ? 0 : -1));

    const focus = (e: FocusEvent) => {
      const el = (e.target as Element).closest<HTMLElement>("[data-b]");
      if (!el) return;
      books(row).forEach((b) => (b.tabIndex = b === el ? 0 : -1));
    };
    const key = (e: KeyboardEvent) => {
      const el = (e.target as Element).closest<HTMLElement>("[data-b]");
      if (!el || e.altKey || e.ctrlKey || e.metaKey) return;
      const list = books(row);
      const at = list.indexOf(el);
      const forward = getComputedStyle(row).direction === "rtl" ? "ArrowLeft" : "ArrowRight";
      const backward = forward === "ArrowRight" ? "ArrowLeft" : "ArrowRight";
      let next: HTMLElement | undefined;
      if (e.key === forward) next = list[at + 1];
      else if (e.key === backward) next = list[at - 1];
      else if (e.key === "Home") next = list[0];
      else if (e.key === "End") next = list.at(-1);
      else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        const down = e.key === "ArrowDown";
        const here = el.getBoundingClientRect();
        const pool = [...document.querySelectorAll("[data-row]")]
          .filter((r) => r.getClientRects().length > 0)
          .flatMap(books)
          .map((b) => ({ b, r: b.getBoundingClientRect() }))
          .filter(({ r }) => (down ? r.bottom > here.bottom + 40 : r.bottom < here.bottom - 40));
        const level = down ? Math.min(...pool.map(({ r }) => r.bottom)) : Math.max(...pool.map(({ r }) => r.bottom));
        next = pool
          .filter(({ r }) => Math.abs(r.bottom - level) < 60)
          .sort((a, b) => Math.abs(middle(a.r) - middle(here)) - Math.abs(middle(b.r) - middle(here)))[0]?.b;
      } else return;
      e.preventDefault();
      next?.focus();
    };
    row.addEventListener("focusin", focus);
    row.addEventListener("keydown", key);
    return () => {
      row.removeEventListener("focusin", focus);
      row.removeEventListener("keydown", key);
    };
  }, [contents]);

  return ref;
}
