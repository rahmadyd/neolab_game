import { create } from "zustand";
import type { Settings } from "@/types/neolab";
const DEFAULT_SETTINGS: Settings = {
  theme: "light",
  soundEnabled: true,
  musicEnabled: true,
  hapticsEnabled: true,
  smartphoneMode: false,
  fontStyle: "standard",
  largeFont: false,
  reducedMotion: false,
  showKeypadOnDesktop: false,
};
const key = "neolab-settings-v3";
function clean(...sources: unknown[]): Settings {
  const result = { ...DEFAULT_SETTINGS };
  for (const source of sources) {
    if (!source || typeof source !== "object") continue;
    for (const k of Object.keys(DEFAULT_SETTINGS) as (keyof Settings)[]) {
      const v = Reflect.get(source, k);
      if (
        k === "theme"
          ? v === "light" || v === "dark"
          : k === "fontStyle"
            ? v === "standard" || v === "dyslexic"
            : typeof v === "boolean"
      )
        Object.assign(result, { [k]: v });
    }
  }
  return result;
}
function save(settings: Settings) {
  try {
    localStorage.setItem(
      key,
      JSON.stringify({ state: { settings }, version: 3 }),
    );
  } catch {}
}
function read(key: string) {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null")?.state;
  } catch {
    return null;
  }
}
export const useSettings = create(() => ({
  settings: DEFAULT_SETTINGS,
  hydrated: false,
}));
export function hydrate() {
  const current = read(key),
    old = read("neolab-v2-storage");
  const settings = clean(
    old?.profiles?.[old?.activeProfileId]?.settings,
    current?.settings ?? current,
  );
  useSettings.setState({ settings, hydrated: true });
  if (!current) save(settings);
}
export function update(values: Partial<Settings>) {
  const settings = clean(useSettings.getState().settings, values);
  useSettings.setState({ settings });
  save(settings);
}
