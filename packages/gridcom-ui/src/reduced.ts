import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

/** Whether the person has asked their system for less motion. False on a server. */
export const reducedMotion = () => typeof matchMedia === "function" && matchMedia(QUERY).matches;

function watch(change: () => void) {
  const query = matchMedia(QUERY);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
}

/** The same, kept up to date in a component. */
export const useReducedMotion = () => useSyncExternalStore(watch, reducedMotion, () => false);
