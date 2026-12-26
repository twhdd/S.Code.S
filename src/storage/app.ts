import { createStore } from "./store";

/** The app's one store. Nothing is opened until it is first used, so importing it is safe anywhere. */
export const progress = createStore();
