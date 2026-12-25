"use client";

import { useSyncExternalStore } from "react";
import type { ListItem, View } from "./types";

/** A value kept in the browser. Works in memory when storage is blocked or full. */
function keep<T>(key: string, area: "localStorage" | "sessionStorage", start: T, valid: (v: unknown) => T) {
  let value = start;
  let loaded = false;
  const listeners = new Set<() => void>();
  const read = () => {
    if (loaded) return value;
    loaded = true;
    try {
      const raw = window[area].getItem(key);
      if (raw) value = valid(JSON.parse(raw));
    } catch {
      // Blocked or damaged: start fresh.
    }
    return value;
  };
  const tell = () => listeners.forEach((l) => l());
  const set = (next: T) => {
    read();
    value = next;
    try {
      window[area].setItem(key, JSON.stringify(next));
    } catch {
      // Still works until the tab closes.
    }
    tell();
  };
  const subscribe = (l: () => void) => {
    const other = (e: StorageEvent) => {
      if (e.key !== key) return;
      loaded = false;
      value = start;
      l();
    };
    listeners.add(l);
    window.addEventListener("storage", other);
    return () => {
      listeners.delete(l);
      window.removeEventListener("storage", other);
    };
  };
  return { set, read, use: () => useSyncExternalStore(subscribe, read, () => start) };
}

const NONE: ListItem[] = [];

export const list = keep<ListItem[]>("bam-list", "localStorage", NONE, (v) =>
  Array.isArray(v) ? v.filter((i): i is ListItem => !!i && typeof i.id === "string" && typeof i.title === "string") : NONE,
);
export const adult = keep<boolean>("bam-adult", "sessionStorage", false, (v) => v === true);

export const add = (item: ListItem) => {
  if (!list.read().some((i) => i.id === item.id)) list.set([...list.read(), item]);
};
export const remove = (id: string) => list.set(list.read().filter((i) => i.id !== id));
export const want = (title: string) => {
  const clean = title.replace(/\s+/g, " ").trim().slice(0, 140);
  if (clean) add({ id: `want:${clean.toLowerCase()}`, title: clean, wanted: true });
  return clean;
};

/** How books are shown. Covers unless the visitor picks the shelf. */
const views = keep<View>("bam-view", "localStorage", "covers", (v) => (v === "shelf" || v === "list" ? v : "covers"));
export const view = {
  ...views,
  set(next: View) {
    // The style sheet reads it from here, so nothing has to render again.
    document.documentElement.dataset.view = next;
    views.set(next);
  },
};
