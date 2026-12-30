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
  addEventListener(type: "navigate", listener: (event: { destination: { index: number } }) => void): void;
  addEventListener(type: "currententrychange", listener: () => void): void;
};

// Module level and in the capture phase, so it runs before the router replaces the page.
// Staying puts the learner back on the entry they left, whether Back or Forward took them away.
/** Set while the guard moves the learner back. `index` is the entry they must arrive on, when it is known. */
let returning: { index?: number } | undefined;
/** The index before the latest change, and the last real index seen. An entry without an index yet is no change. */
let leaving: number | undefined;
let current: number | undefined;
if (typeof window !== "undefined") {
  const navigation = (window as unknown as { navigation?: NavigationApi }).navigation;
  current = navigation?.currentEntry?.index;
  navigation?.addEventListener("navigate", (event) => {
    // A move to another real entry means the guard's move never came (no popstate), so the next move is guarded again.
    // Next's own replace during a move has no index yet, and is not a move.
    const { index } = event.destination;
    if (returning?.index !== undefined && index >= 0 && index !== returning.index) returning = undefined;
  });
  // Reported after the entry moves, and before popstate. Next's own listeners can move the entry early, so it is read here.
  navigation?.addEventListener("currententrychange", () => {
    const next = navigation.currentEntry?.index;
    // A replace to the same entry (Next does one during a Back) is no move, so it must not overwrite the entry left.
    if (next === undefined || next < 0 || next === current) return;
    leaving = current;
    current = next;
  });
  addEventListener(
    "popstate",
    () => {
      if (returning) {
        returning = undefined;
        return;
      }
      const from = leaving;
      const to = navigation?.currentEntry?.index;
      // Without the Navigation API the move is assumed to be Back, as it always was.
      const known = from !== undefined && to !== undefined && from >= 0 && to >= 0;
      const step = known ? from - to : 1;
      // The same entry again: nothing was left, so there is nothing to ask about.
      if (step === 0 || mayLeave()) return;
      returning = { index: known ? from : undefined };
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
