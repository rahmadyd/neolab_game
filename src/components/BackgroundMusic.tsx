"use client";

import { useEffect } from "react";
import {
  resumeAudio,
  startBackgroundMusic,
  stopBackgroundMusic,
  type MusicTrackId,
} from "@/lib/sound";
import { useSettings } from "@/lib/settings";

export function BackgroundMusic({ track }: { track: MusicTrackId }) {
  const hydrated = useSettings((s) => s.hydrated);
  const musicEnabled = useSettings(s=>s.settings.musicEnabled) && hydrated;
  useEffect(() => {
    if (!musicEnabled) {
      stopBackgroundMusic();
      return;
    }

    startBackgroundMusic(track);

    const unlock = () => {
      resumeAudio();
      startBackgroundMusic(track);
    };
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    window.addEventListener("touchstart", unlock);

    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      window.removeEventListener("touchstart", unlock);
      stopBackgroundMusic();
    };
  }, [musicEnabled, track]);

  return null;
}
