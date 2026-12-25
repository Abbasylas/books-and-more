/**
 * Panels that cover the page. A modal dialog would restyle every book behind it
 * in the same frame as the tap, so these open as popovers and the page behind
 * is switched off a moment later, when nothing is moving.
 *
 * Opening a panel is a step the visitor can take back. With `step` the panel
 * adds itself to the browser's history, so Back closes it like any other page.
 */
type Layer = { el: HTMLElement; back: HTMLElement | null; close: () => void; step: string | null };
const stack: Layer[] = [];
let timer = 0;
let steps = 0;

const under = () => [document.getElementById("site"), ...stack.map((l) => l.el)].filter((e) => e !== null);

function settle() {
  const top = stack.at(-1)?.el;
  for (const el of under()) el.inert = !!top && el !== top;
}

export function openLayer(el: HTMLElement, close: () => void, { step = false } = {}) {
  if (stack.some((l) => l.el === el)) return;
  const name = step ? `${Date.now()}-${++steps}` : null;
  if (name) history.pushState({ ...history.state, layer: name }, "");
  stack.push({ el, back: document.activeElement as HTMLElement | null, close, step: name });
  document.documentElement.dataset.covered = "";
  el.showPopover();
  clearTimeout(timer);
  timer = window.setTimeout(settle, 700);
}

/** Puts the panel away and gives focus back to whatever opened it. */
function drop(el: HTMLElement) {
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

export function closeLayer(el: HTMLElement) {
  const layer = stack.find((l) => l.el === el);
  if (!layer) return;
  const ours = layer.step && history.state?.layer === layer.step;
  drop(el);
  if (ours) history.back();
}

export const covered = () => stack.length > 0;

/** Escape and Back close the top panel. Tab stays inside it even before the page behind is off. */
export function watchLayers() {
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
  const pop = (e: PopStateEvent) => {
    const top = stack.at(-1);
    if (top?.step && e.state?.layer !== top.step) drop(top.el);
  };
  // A link inside a panel takes the panel's place in the history, so Back returns to the page.
  const link = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element).closest?.<HTMLAnchorElement>("a[href]");
    const top = stack.at(-1);
    if (!a || !top?.step || !top.el.contains(a) || a.dataset.b || a.target || a.origin !== location.origin) return;
    e.preventDefault();
    location.replace(a.href);
  };
  window.addEventListener("keydown", key);
  window.addEventListener("popstate", pop);
  document.addEventListener("click", link);
  return () => {
    window.removeEventListener("keydown", key);
    window.removeEventListener("popstate", pop);
    document.removeEventListener("click", link);
  };
}
