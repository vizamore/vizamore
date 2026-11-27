"use client";

import { useEffect, useState } from "react";

/** True when the media query matches. False during SSR and the first render. */
export function useMedia(query: string) {
  const [match, setMatch] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatch(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);
  return match;
}

export const useIsPhone = () => useMedia("(max-width: 639px)");
