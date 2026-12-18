"use client";

import { useEffect } from "react";
import { hydrate,useSettings } from "@/lib/settings";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(hydrate,[])
  const hydrated = useSettings((s) => s.hydrated);
  const settings = useSettings(s=>s.settings);

  const theme = settings.theme ?? "light";
  const fontStyle = settings.fontStyle ?? "standard";
  const largeFont = settings.largeFont ?? false;
  const reducedMotion = settings.reducedMotion ?? false;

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
