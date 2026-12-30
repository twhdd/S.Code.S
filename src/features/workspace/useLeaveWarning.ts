"use client";

import { useEffect, type RefObject } from "react";

const MESSAGE = "Your latest changes in this lesson are not saved. Leave anyway?";

/**
 * Pages that may hold text the learner would lose. A page is kept after it is replaced, because the
 * router can replace it before the Back guard runs. Cleared once the learner accepts leaving.
 */
const atRiskPages = new Set<RefObject<boolean>>();

/** Asks before leaving while a page holds unsaved text. Returns whether the learner may leave. */
function mayLeave() {
  if (![...atRiskPages].some((page) => page.current)) return true;
  if (!window.confirm(MESSAGE)) return false;
  atRiskPages.clear();
  return true;
}

/** The part of the Navigation API this file uses. Not every TypeScript DOM library declares it yet. */
type NavigationApi = {
  currentEntry: { index: number } | null;
  addEventListener(type: "currententrychange", listener: (event: { from: { index: number } | null }) => void): void;
};

// Module level and in the capture phase, so it runs before the router replaces the page.
// Staying puts the learner back on the entry they left, whether Back or Forward took them away.
let returning = false;
/** The entry index before the latest navigation. The browser reports it before `popstate`. */
let before: number | undefined;
if (typeof window !== "undefined") {
  const navigation = (window as unknown as { navigation?: NavigationApi }).navigation;
  // The router can report a second change from an entry that has no index yet (-1). It must not replace the real one.
  navigation?.addEventListener("currententrychange", (event) => {
    if (event.from && event.from.index >= 0) before = event.from.index;
  });
  addEventListener(
    "popstate",
    () => {
      if (returning) {
        returning = false;
        return;
      }
      if (mayLeave()) return;
      const from = before;
      const to = navigation?.currentEntry?.index;
      // Without the Navigation API the move is assumed to be Back, as it always was.
      const step = from === undefined || to === undefined || from < 0 || to < 0 ? 1 : from - to;
      if (step === 0) return;
      returning = true;
      window.history.go(step);
    },
    true,
  );
}

/**
 * Asks before the learner leaves while `atRisk` is true: on reload and close, on links, and on the
 * browser's Back and Forward buttons.
 */
export function useLeaveWarning(atRisk: RefObject<boolean>) {
  useEffect(() => {
    const unload = (event: BeforeUnloadEvent) => {
      if (atRisk.current) event.preventDefault();
    };
    const click = (event: MouseEvent) => {
      if (!atRisk.current || event.defaultPrevented || event.button !== 0) return;
      // These open the link somewhere else, so this page stays.
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
      if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
      // Another site loads a new page, which `beforeunload` already covers.
      if (link.origin !== location.origin || link.pathname === location.pathname) return;
      // The app's own links do nothing once the click is cancelled.
      if (!mayLeave()) event.preventDefault();
    };
    atRiskPages.add(atRisk);
    addEventListener("beforeunload", unload);
    // On the way down, so this runs before the link acts.
    addEventListener("click", click, true);
    return () => {
      removeEventListener("beforeunload", unload);
      removeEventListener("click", click, true);
    };
  }, [atRisk]);
}
