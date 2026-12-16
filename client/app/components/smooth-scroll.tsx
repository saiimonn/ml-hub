"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

export default function SmoothScroll() {
  const pathname = usePathname();

  // Discard scroll momentum when navigating to a different page.
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | undefined;

    function syncMotion() {
      lenis?.destroy();
      lenis = reducedMotion.matches
        ? undefined
        : new Lenis({ autoRaf: true, allowNestedScroll: true, lerp: 0.14 });
    }

    syncMotion();
    reducedMotion.addEventListener("change", syncMotion);
    return () => {
      reducedMotion.removeEventListener("change", syncMotion);
      lenis?.destroy();
    };
  }, [pathname]);

  return null;
}
