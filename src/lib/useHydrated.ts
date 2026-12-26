"use client";

import { useSyncExternalStore } from "react";

const never = () => () => {};

/** False in the built page, true once it responds. What is typed before that would be lost. */
export const useHydrated = () => useSyncExternalStore(never, () => true, () => false);
