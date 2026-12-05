/**
 * Runs a page change as a liquid ripple: the browser snapshots the page,
 * `update` changes it, and the new page spreads out from the centre of
 * `origin` in a soft-edged circle (styles under `html[data-vt="ripple"]` in
 * globals.css). Used by the theme and language toggles.
 *
 * Without the View Transitions API, under reduced motion or on a hidden page,
 * `update` just runs.
 */
type ViewTransitionDoc = Document & {
  startViewTransition?: (update: () => void | Promise<void>) => { finished: Promise<void>; ready: Promise<void>; updateCallbackDone: Promise<void> };
};

export function rippleTransition(origin: Element | null, update: () => void | Promise<void>) {
  const doc = document as ViewTransitionDoc;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Browsers skip transitions on hidden pages, so don't start one there.
  if (!doc.startViewTransition || reduced || !origin || document.hidden) {
    void update();
    return;
  }
  const box = origin.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  // Far enough to reach the furthest corner of the window.
  const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  // Read <html> fresh each time: changing language redraws the root layout,
  // which can drop these, so they are set again once the update is in.
  const mark = () => {
    const root = document.documentElement;
    root.style.setProperty("--vt-x", `${x}px`);
    root.style.setProperty("--vt-y", `${y}px`);
    root.style.setProperty("--vt-r", `${Math.ceil(reach)}px`);
    root.dataset.vt = "ripple";
  };
  mark();
  const done = () => {
    const root = document.documentElement;
    delete root.dataset.vt;
    root.style.removeProperty("--vt-x");
    root.style.removeProperty("--vt-y");
    root.style.removeProperty("--vt-r");
  };
  try {
    const transition = doc.startViewTransition(async () => {
      await update();
      mark();
    });
    // A skipped transition rejects `ready`; the update itself still runs.
    transition.ready.catch(() => {});
    transition.updateCallbackDone.catch(() => {});
    transition.finished.then(done, done);
  } catch {
    done();
    void update();
  }
}

/**
 * Resolves once `ready()` is true (checked on every DOM change to <html>), or
 * after `timeout` ms so a slow navigation never freezes the page.
 */
export function waitFor(ready: () => boolean, timeout = 2500): Promise<void> {
  return new Promise((resolve) => {
    if (ready()) return resolve();
    const stop = () => {
      observer.disconnect();
      clearTimeout(timer);
      resolve();
    };
    const observer = new MutationObserver(() => {
      if (ready()) stop();
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang", "dir"] });
    const timer = setTimeout(stop, timeout);
  });
}
