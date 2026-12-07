import { useSyncExternalStore } from "react";

// phones, and touch tablets held upright: both get the scrolling feed
export const PHONE = "(max-width: 760px), (pointer: coarse) and (orientation: portrait) and (max-width: 1100px)";

export function useMedia(query) {
  return useSyncExternalStore(
    cb => {
      const m = matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => matchMedia(query).matches
  );
}
