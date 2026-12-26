import { create } from "zustand";
import { persist } from "zustand/middleware";
import { normalizePlaybackRate, type PlaybackRate } from "../helpers/playerControls.helpers";

interface PlayerSettingsState {
  quality: number | null;
  playbackRate: PlaybackRate;
  volume: number;
  muted: boolean;
  setQuality: (quality: number | null) => void;
  setPlaybackRate: (rate: number) => void;
  setVolume: (volume: number) => void;
  setMuted: (muted: boolean) => void;
}

const clampVolume = (value: number): number => {
  if (!Number.isFinite(value)) return 1;
  return Math.max(0, Math.min(1, value));
};

export const usePlayerSettingsStore = create<PlayerSettingsState>()(
  persist(
    (set) => ({
      quality: 720,
      playbackRate: 1,
      volume: 1,
      muted: false,
      setQuality: (quality) => set({ quality }),
      setPlaybackRate: (rate) => set({ playbackRate: normalizePlaybackRate(rate) }),
      setVolume: (volume) => set({ volume: clampVolume(volume) }),
      setMuted: (muted) => set({ muted }),
    }),
    {
      name: "ebliko-player-settings",
    },
  ),
);
