"use client";

import { useEffect, type RefObject } from "react";

const MESSAGE = "Your latest changes in this lesson are not saved. Leave anyway?";

/**
 * Asks before the learner leaves while `atRisk` is true: on reload and close, and on links.
 * The browser's Back button cannot be held, so `unsavedCode` covers it.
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
      if (!window.confirm(MESSAGE)) event.preventDefault();
    };
    addEventListener("beforeunload", unload);
    // On the way down, so this runs before the link acts.
    addEventListener("click", click, true);
    return () => {
      removeEventListener("beforeunload", unload);
      removeEventListener("click", click, true);
    };
  }, [atRisk]);
}
