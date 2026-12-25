/**
 * Panels that cover the page. A modal dialog would restyle every book behind it
 * in the same frame as the tap, so these open as popovers and the page behind
 * is switched off a moment later, when nothing is moving.
 */
const stack: { el: HTMLElement; back: HTMLElement | null; close: () => void }[] = [];
let timer = 0;

const under = () => [document.getElementById("site"), document.getElementById("dock"), ...stack.map((l) => l.el)].filter((e) => e !== null);

function settle() {
  const top = stack.at(-1)?.el;
  for (const el of under()) el.inert = !!top && el !== top;
}

export function openLayer(el: HTMLElement, close: () => void) {
  if (stack.some((l) => l.el === el)) return;
  stack.push({ el, back: document.activeElement as HTMLElement | null, close });
  document.documentElement.dataset.covered = "";
  el.showPopover();
  clearTimeout(timer);
  timer = window.setTimeout(settle, 700);
}

/** Puts the panel away and gives focus back to whatever opened it. */
export function closeLayer(el: HTMLElement) {
  const at = stack.findIndex((l) => l.el === el);
  if (at < 0) return;
  const [{ back }] = stack.splice(at, 1);
  clearTimeout(timer);
  el.inert = false;
  settle();
  el.hidePopover();
  if (!stack.length) delete document.documentElement.dataset.covered;
  if (back?.isConnected) back.focus({ preventScroll: true });
}

export const covered = () => stack.length > 0;

/** Escape closes the top panel. Tab stays inside it even before the page behind is off. */
export function watchKeys() {
  const key = (e: KeyboardEvent) => {
    const top = stack.at(-1);
    if (!top) return;
    if (e.key === "Escape") {
      e.preventDefault();
      top.close();
    } else if (e.key === "Tab") {
      settle();
    }
  };
  window.addEventListener("keydown", key);
  return () => window.removeEventListener("keydown", key);
}
