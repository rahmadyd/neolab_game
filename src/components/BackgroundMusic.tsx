"use client";

import { useEffect } from "react";
import {
  resumeAudio,
  startBackgroundMusic,
  stopBackgroundMusic,
  type MusicTrackId,
} from "@/lib/sound";
import { selectActiveProfile, useNeoLabStore } from "@/lib/store";

export function BackgroundMusic({ track }: { track: MusicTrackId }) {
  const hydrated = useNeoLabStore((s) => s.hydrated);
  const profile = useNeoLabStore(selectActiveProfile);
  const musicEnabled = hydrated
    ? (profile?.settings.musicEnabled ?? true)
    : false;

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
