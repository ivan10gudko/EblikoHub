import {
  FaChevronLeft,
  FaChevronRight,
  FaExpand,
  FaPause,
  FaPlay,
  FaVolumeMute,
  FaVolumeUp,
} from "react-icons/fa";
import type { AnimeSourceOptionDto } from "../model/media.types";
import {
  formatTime,
  getNextEpisodeNumber,
  getPrevEpisodeNumber,
  type PlaybackRate,
} from "../helpers/playerControls.helpers";
import { PlayerSettingsMenu } from "./PlayerSettingsMenu";

export interface PlayerPlaybackProps {
  visible: boolean;
  playing: boolean;
  currentTime: number;
  duration: number;
  onSeek: (time: number) => void;
  onTogglePlayback: () => void;
  onToggleFullscreen: () => void;
}

export interface PlayerEpisodeProps {
  episode: number;
  episodeCount: number;
  onEpisodeChange: (episode: number) => void;
}

export interface PlayerAudioProps {
  volume: number;
  muted: boolean;
  onToggleMute: () => void;
  onVolumeChange: (volume: number) => void;
}

export interface PlayerSettingsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSourcesMenuOpenChange: (open: boolean) => void;
  selectedProvider: string | null;
  activeProvider: string | null;
  sources: AnimeSourceOptionDto[];
  sourcesLoading: boolean;
  onSelectProvider: (provider: string | null) => void;
  quality: number | null;
  qualities: number[];
  onSelectQuality: (quality: number | null) => void;
  playbackRate: PlaybackRate;
  onSelectPlaybackRate: (rate: number) => void;
  portalContainer: HTMLElement | undefined;
}

interface PlayerControlsProps {
  playback: PlayerPlaybackProps;
  episode: PlayerEpisodeProps;
  audio: PlayerAudioProps;
  settings: PlayerSettingsProps;
}

const controlBtnClass =
  "grid h-10 w-10 shrink-0 place-items-center rounded transition-colors hover:bg-foreground/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-40";

export const PlayerControls: React.FC<PlayerControlsProps> = ({
  playback,
  episode,
  audio,
  settings,
}) => {
  const prevEpisode = getPrevEpisodeNumber(episode.episode);
  const nextEpisode = getNextEpisodeNumber(episode.episode, episode.episodeCount);

  return (
    <div
      className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-background/95 to-transparent px-3 pb-3 pt-10 transition-opacity duration-200 ${playback.visible ? "opacity-100" : "pointer-events-none opacity-0"}`}
    >
      <input
        aria-label="Playback progress"
        type="range"
        min={0}
        max={playback.duration || 0}
        step="0.1"
        value={Math.min(playback.currentTime, playback.duration || 0)}
        onChange={(event) => playback.onSeek(Number(event.target.value))}
        className="h-3 w-full cursor-pointer accent-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
      />
      <div className="mt-1 flex flex-wrap items-center gap-1 text-foreground sm:gap-2">
        <button
          type="button"
          aria-label={playback.playing ? "Pause" : "Play"}
          onClick={playback.onTogglePlayback}
          className={controlBtnClass}
        >
          {playback.playing ? <FaPause /> : <FaPlay />}
        </button>
        <button
          type="button"
          aria-label="Previous episode"
          disabled={prevEpisode === null}
          onClick={() => prevEpisode !== null && episode.onEpisodeChange(prevEpisode)}
          className={controlBtnClass}
        >
          <FaChevronLeft />
        </button>
        <button
          type="button"
          aria-label="Next episode"
          disabled={nextEpisode === null}
          onClick={() => nextEpisode !== null && episode.onEpisodeChange(nextEpisode)}
          className={controlBtnClass}
        >
          <FaChevronRight />
        </button>
        <span className="min-w-20 text-xs tabular-nums">
          {formatTime(playback.currentTime)} / {formatTime(playback.duration)}
        </span>
        <button
          type="button"
          aria-label={audio.muted ? "Unmute" : "Mute"}
          onClick={audio.onToggleMute}
          className={`ml-auto ${controlBtnClass}`}
        >
          {audio.muted ? <FaVolumeMute /> : <FaVolumeUp />}
        </button>
        <input
          aria-label="Volume"
          type="range"
          min={0}
          max={1}
          step="0.05"
          value={audio.muted ? 0 : audio.volume}
          onChange={(event) => audio.onVolumeChange(Number(event.target.value))}
          className="hidden h-3 w-20 cursor-pointer accent-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary sm:block"
        />

        <PlayerSettingsMenu
          open={settings.open}
          onOpenChange={settings.onOpenChange}
          onSourcesMenuOpenChange={settings.onSourcesMenuOpenChange}
          selectedProvider={settings.selectedProvider}
          activeProvider={settings.activeProvider}
          sources={settings.sources}
          sourcesLoading={settings.sourcesLoading}
          onSelectProvider={settings.onSelectProvider}
          quality={settings.quality}
          qualities={settings.qualities}
          onSelectQuality={settings.onSelectQuality}
          playbackRate={settings.playbackRate}
          onSelectPlaybackRate={settings.onSelectPlaybackRate}
          portalContainer={settings.portalContainer}
        />

        <button
          type="button"
          aria-label="Fullscreen"
          onClick={playback.onToggleFullscreen}
          className={controlBtnClass}
        >
          <FaExpand />
        </button>
      </div>
    </div>
  );
};