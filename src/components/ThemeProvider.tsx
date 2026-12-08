"use client";

import { useEffect } from "react";
import { selectActiveProfile, useNeoLabStore } from "@/lib/store";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const hydrated = useNeoLabStore((s) => s.hydrated);
  const profile = useNeoLabStore(selectActiveProfile);

  const theme = profile?.settings.theme ?? "light";
  const fontStyle = profile?.settings.fontStyle ?? "standard";
  const largeFont = profile?.settings.largeFont ?? false;
  const reducedMotion = profile?.settings.reducedMotion ?? false;

  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    root.setAttribute("data-font-style", fontStyle);
    root.setAttribute("data-font", largeFont ? "large" : "normal");
    root.setAttribute("data-motion", reducedMotion ? "reduced" : "normal");
  }, [hydrated, theme, fontStyle, largeFont, reducedMotion]);

  return <>{children}</>;
}
