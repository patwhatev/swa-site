import { useSyncExternalStore } from "react";

export const PHONE = "(max-width: 760px)";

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
