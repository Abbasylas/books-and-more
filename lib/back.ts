/** The part of the Navigation API we use. Not every browser has it yet. */
type Nav = { currentEntry: { index: number } | null };

const KEY = "bam-from";

/** Remembers how long the history was when the visitor arrived. */
export function markArrival() {
  try {
    if (sessionStorage.getItem(KEY) === null) sessionStorage.setItem(KEY, String(history.length));
  } catch {
    // Without storage, Back simply goes one level up.
  }
}

/** True if the step before this one was also on this site. */
export function cameFromHere() {
  const nav = (window as unknown as { navigation?: Nav }).navigation;
  if (nav?.currentEntry) return nav.currentEntry.index > 0;
  try {
    return history.length > Number(sessionStorage.getItem(KEY) ?? Infinity);
  } catch {
    return false;
  }
}
