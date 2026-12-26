import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { FaPlay, FaRedo, FaSpinner } from "react-icons/fa";
import { notify } from "~/shared/lib/notify";
import type { Anime } from "~/entities/title/model/animeTitle.types";
import {
  useAnimeSources,
  useAnimeVoices,
  useEpisodeStream,
} from "../hooks/useMedia";
import type {
  EpisodeStreamQueryDto,
  MediaLanguage,
  VoiceOptionDto,
} from "../model/media.types";
import {
  buildEpisodeStreamQuery,
  clampEpisodeNumber,
  getNextEpisodeNumber,
  getPrevEpisodeNumber,
  logPlayerError,
  normalizePlaybackRate,
  sortQualitiesDesc,
} from "../helpers/playerControls.helpers";
import { useHlsPlayback } from "../hooks/useHlsPlayback";
import { usePlayerSettingsStore } from "../store/playerSettings.store";
import { PlayerControls } from "./PlayerControls";
import { PlayerSelectors } from "./PlayerSelectors";

interface AnimePlayerProps {
  anime: Anime;
}

const getStoredLanguage = (): MediaLanguage => {
  if (typeof window === "undefined") return "ENG";
  return localStorage.getItem("ebliko-media-language") === "RU" ? "RU" : "ENG";
};

export const AnimePlayer: React.FC<AnimePlayerProps> = ({ anime }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsTimerRef = useRef<number | null>(null);
  const lastVoicesErrorRef = useRef<unknown>(null);
  const lastStreamErrorRef = useRef<unknown>(null);

  const {
    quality,
    playbackRate,
    volume,
    muted,
    setQuality,
    setPlaybackRate,
    setVolume,
    setMuted,
  } = usePlayerSettingsStore();

  const [language, setLanguage] = useState<MediaLanguage>(getStoredLanguage);
  const [provider, setProvider] = useState<string | null>(null);
  const [voice, setVoice] = useState<VoiceOptionDto | null>(null);
  const episodeCount = Math.max(0, anime.episodes ?? 0);
  const [episode, setEpisode] = useState(1);
  const [manifestQualities, setManifestQualities] = useState<number[]>([]);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [loadingVideo, setLoadingVideo] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [sourcesMenuOpen, setSourcesMenuOpen] = useState(false);
  const [playbackRetryNonce, setPlaybackRetryNonce] = useState(0);

  const resetSelection = useCallback(() => {
    setPlaying(false);
    setVoice(null);
    setManifestQualities([]);
  }, []);

  const handlePlaybackReset = useCallback(() => {
    setCurrentTime(0);
    setDuration(0);
    setPlaying(false);
  }, []);

  const sourcesQuery = useAnimeSources(language, provider, settingsOpen || sourcesMenuOpen);

  const voices = useAnimeVoices({
    malId: anime.mal_id,
    language,
    title: anime.title,
    titleEnglish: anime.title_english,
    year: anime.year,
    episodesCount: anime.episodes,
    provider,
  });

  const sourceAnimeId = voice ? voice.sourceAnimeId || String(anime.mal_id) : undefined;
  const baseStreamQuery =
    voice && sourceAnimeId
      ? buildEpisodeStreamQuery(voice, language, sourceAnimeId, quality)
      : null;

  const streamQuery: EpisodeStreamQueryDto | null = baseStreamQuery
    ? {
        ...baseStreamQuery,
        provider: voice?.providerName ?? provider ?? baseStreamQuery.provider,
      }
    : null;

  const stream = useEpisodeStream(
    sourceAnimeId,
    episode,
    streamQuery,
    Boolean(voice && episodeCount > 0),
  );

  const streamUrl = stream.data?.streamUrl || null;
  const streamLoading = Boolean(voice && episodeCount > 0 && stream.isFetching);
  const streamError =
    voice && episodeCount > 0 && (stream.isError || (stream.isSuccess && !streamUrl))
      ? "Failed to load video stream."
      : null;

  const qualities = manifestQualities.length
    ? manifestQualities
    : sortQualitiesDesc(stream.data?.availableQualities ?? []);

  const activeProvider =
    voice?.providerName ?? provider ?? sourcesQuery.data?.defaultProvider ?? null;

  const { hlsRef, playbackErrorReportedRef } = useHlsPlayback({
    videoRef,
    streamUrl,
    quality,
    playbackRate,
    playbackRetryNonce,
    onLoadingChange: setLoadingVideo,
    onErrorChange: setVideoError,
    onManifestQualitiesChange: setManifestQualities,
    onPlaybackReset: handlePlaybackReset,
  });

  useEffect(() => {
    setProvider(null);
    resetSelection();
  }, [language, anime.mal_id, resetSelection]);

  useEffect(() => {
    resetSelection();
  }, [provider, resetSelection]);

  useEffect(() => {
    if (!voice && voices.data?.length) setVoice(voices.data[0]);
  }, [voice, voices.data]);

  useEffect(() => {
    if (!voices.isError) {
      lastVoicesErrorRef.current = null;
      return;
    }
    if (!voices.error || lastVoicesErrorRef.current === voices.error) return;
    lastVoicesErrorRef.current = voices.error;
    logPlayerError("Voice list loading", voices.error, {
      language,
      animeId: anime.mal_id,
      provider,
    });
    notify.error("Failed to load voice list.");
  }, [anime.mal_id, language, provider, voices.error, voices.isError]);

  useEffect(() => {
    if (!stream.isError) {
      lastStreamErrorRef.current = null;
      return;
    }
    if (!stream.error || lastStreamErrorRef.current === stream.error) return;
    lastStreamErrorRef.current = stream.error;
    logPlayerError("Stream loading", stream.error, {
      animeId: anime.mal_id,
      episode,
      language,
      provider: streamQuery?.provider,
      voiceType: voice?.type,
    });
    notify.error("Failed to load video stream.");
  }, [anime.mal_id, episode, language, stream.error, stream.isError, streamQuery?.provider, voice?.type]);

  useEffect(() => {
    if (stream.isSuccess && !stream.data?.streamUrl) {
      logPlayerError("Stream loading", new Error("Media API returned an empty stream URL"), {
        animeId: anime.mal_id,
        episode,
        language,
        provider: streamQuery?.provider,
      });
    }
  }, [anime.mal_id, episode, language, stream.data?.streamUrl, stream.isSuccess, streamQuery?.provider]);

  useEffect(() => {
    localStorage.setItem("ebliko-media-language", language);
  }, [language]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = volume;
    video.muted = muted;
  }, [volume, muted, streamUrl]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.playbackRate = playbackRate;
  }, [playbackRate, streamUrl]);

  useEffect(
    () => () => {
      if (controlsTimerRef.current) window.clearTimeout(controlsTimerRef.current);
    },
    [],
  );

  const showControls = (): void => {
    setControlsVisible(true);
    if (controlsTimerRef.current) window.clearTimeout(controlsTimerRef.current);
    controlsTimerRef.current = window.setTimeout(() => {
      if (playing && !settingsOpen) setControlsVisible(false);
    }, 2200);
  };

  const togglePlayback = async (): Promise<void> => {
    const video = videoRef.current;
    if (!video || !streamUrl) return;
    if (video.paused) {
      try {
        playbackErrorReportedRef.current = false;
        setVideoError(null);
        video.playbackRate = playbackRate;
        await video.play();
      } catch (err) {
        if ((err as DOMException)?.name !== "AbortError") {
          playbackErrorReportedRef.current = true;
          logPlayerError("Playback start", err);
          setVideoError("Failed to play video.");
          notify.error("Failed to play video.");
        }
      }
    } else {
      video.pause();
    }
  };

  const seekBy = (seconds: number): void => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = Math.max(0, Math.min(video.duration || 0, video.currentTime + seconds));
  };

  const handleSeek = (time: number): void => {
    const video = videoRef.current;
    if (video) video.currentTime = time;
  };

  const handleVolumeChange = (next: number): void => {
    setVolume(next);
    if (videoRef.current) {
      videoRef.current.volume = next;
      videoRef.current.muted = next === 0;
    }
    setMuted(next === 0);
  };

  const toggleMute = (): void => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setMuted(nextMuted);
  };

  const toggleFullscreen = async (): Promise<void> => {
    try {
      if (!document.fullscreenElement) await containerRef.current?.requestFullscreen?.();
      else await document.exitFullscreen();
    } catch (error) {
      logPlayerError("Fullscreen toggle", error);
      notify.error("Failed to toggle fullscreen mode.");
    }
  };

  const changeEpisode = (next: number): void => {
    if (episodeCount <= 0) return;
    setPlaying(false);
    setManifestQualities([]);
    setEpisode(clampEpisodeNumber(next, episodeCount));
  };

  const handleVoiceChange = (nextVoice: VoiceOptionDto | null): void => {
    setPlaying(false);
    setManifestQualities([]);
    setVoice(nextVoice);
  };

  const selectQuality = (next: number | null): void => {
    if (next !== quality) {
      setPlaying(false);
      setQuality(next);
    }
    setSettingsOpen(false);
  };

  const selectPlaybackRate = (next: number): void => {
    const normalized = normalizePlaybackRate(next);
    setPlaybackRate(normalized);
    if (videoRef.current) videoRef.current.playbackRate = normalized;
  };

  const selectProvider = (next: string | null): void => {
    if (next !== provider) {
      resetSelection();
      setProvider(next);
    }
    setSourcesMenuOpen(false);
    setSettingsOpen(false);
  };

  const handlePlayerKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>): void => {
    const target = event.target as HTMLElement;
    const isPlayerSurface = target === containerRef.current || target === videoRef.current;
    const key = event.key.toLowerCase();
    const isPlayerShortcut =
      event.code === "Space" ||
      ["k", "m", "f", "n", "p"].includes(key) ||
      event.key.startsWith("Arrow");

    if (
      !isPlayerSurface &&
      target.closest(
        "input, textarea, select, button, a, [contenteditable='true'], [role='combobox'], [role='menuitem'], [tabindex]",
      )
    ) {
      if (isPlayerShortcut) event.stopPropagation();
      return;
    }

    const prevEpisode = getPrevEpisodeNumber(episode);
    const nextEpisode = getNextEpisodeNumber(episode, episodeCount);

    if (event.code === "Space" || key === "k") {
      event.preventDefault();
      void togglePlayback();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      seekBy(-10);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      seekBy(10);
    } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      const currentVol = videoRef.current?.volume ?? volume;
      const delta = event.key === "ArrowUp" ? 0.05 : -0.05;
      handleVolumeChange(Math.max(0, Math.min(1, currentVol + delta)));
    } else if (key === "m") {
      event.preventDefault();
      toggleMute();
    } else if (key === "f") {
      event.preventDefault();
      void toggleFullscreen();
    } else if (key === "n" && nextEpisode !== null) {
      event.preventDefault();
      changeEpisode(nextEpisode);
    } else if (key === "p" && prevEpisode !== null) {
      event.preventDefault();
      changeEpisode(prevEpisode);
    } else {
      return;
    }

    event.stopPropagation();
    showControls();
  };

  return (
    <section className="mt-6 w-full">
      <h4 className="mb-2 text-lg font-normal text-foreground">Watch</h4>
      <PlayerSelectors
        language={language}
        onLanguageChange={setLanguage}
        voices={voices.data ?? []}
        voice={voice}
        voicesLoading={voices.isPending}
        onVoiceChange={handleVoiceChange}
        episode={episode}
        episodeCount={episodeCount}
        onEpisodeChange={changeEpisode}
      />

      {voices.isError && (
        <div className="mb-3 rounded-md border border-danger/40 bg-card p-3 text-sm text-foreground-muted">
          Could not load voices for this language.
          <button
            type="button"
            className="ml-2 rounded-sm text-primary underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
            onClick={() => void voices.refetch()}
          >
            Retry
          </button>
        </div>
      )}

      <div
        ref={containerRef}
        tabIndex={0}
        className="relative aspect-video w-full overflow-hidden rounded-lg border border-border bg-background outline-none focus-visible:ring-2 focus-visible:ring-primary"
        onMouseMove={showControls}
        onTouchStart={showControls}
        onMouseLeave={() => playing && !settingsOpen && setControlsVisible(false)}
        onFocus={showControls}
        onKeyDown={handlePlayerKeyDown}
      >
        <video
          ref={videoRef}
          className="h-full w-full object-contain"
          playsInline
          preload="metadata"
          tabIndex={0}
          onPlay={() => {
            setPlaying(true);
            showControls();
          }}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
          onLoadedMetadata={(event) => {
            event.currentTarget.playbackRate = playbackRate;
            event.currentTarget.volume = volume;
            event.currentTarget.muted = muted;
            setDuration(event.currentTarget.duration);
            setLoadingVideo(false);
          }}
          onWaiting={() => setLoadingVideo(true)}
          onCanPlay={(event) => {
            event.currentTarget.playbackRate = playbackRate;
            setLoadingVideo(false);
          }}
          onError={() => {
            if (hlsRef.current || playbackErrorReportedRef.current) return;
            playbackErrorReportedRef.current = true;
            logPlayerError("Native video playback", new Error("Browser media element error"), {
              mediaErrorCode: videoRef.current?.error?.code,
            });
            setLoadingVideo(false);
            setVideoError("Failed to play video.");
            notify.error("Failed to play video.");
          }}
        />

        {!streamUrl && streamLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background text-center text-sm text-foreground-muted">
            <FaSpinner className="animate-spin text-2xl text-primary" />
            <span>Loading video stream...</span>
          </div>
        )}

        {!streamUrl && !streamLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/80 px-6 text-center text-sm text-foreground-muted">
            {streamError ||
              (episodeCount === 0
                ? "No episodes available."
                : voice
                  ? "Choose an episode to start watching."
                  : "Choose a language and voice to begin.")}
            {streamError && (
              <button
                type="button"
                aria-label="Retry stream loading"
                className="ml-3 inline-flex min-h-10 items-center gap-2 rounded px-2 text-primary hover:bg-background-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                onClick={() => void stream.refetch()}
              >
                <FaRedo />
                Retry
              </button>
            )}
          </div>
        )}

        {(streamLoading || loadingVideo) && streamUrl && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/30 text-primary">
            <FaSpinner className="animate-spin text-3xl" />
          </div>
        )}

        {videoError && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/80 px-6 text-center text-sm text-foreground">
            <span>{videoError}</span>
            <button
              type="button"
              aria-label="Retry video playback"
              className="ml-3 inline-flex min-h-10 items-center gap-2 rounded px-2 text-primary hover:bg-background-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
              onClick={() => setPlaybackRetryNonce((value) => value + 1)}
            >
              <FaRedo />
              Retry
            </button>
          </div>
        )}

        {streamUrl && !playing && !streamLoading && !loadingVideo && !videoError && (
          <button
            type="button"
            aria-label="Play"
            onClick={() => void togglePlayback()}
            className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-background shadow-primary-bouncy transition-transform hover:scale-105 hover:bg-primary-hover active:shadow-primary-bouncy-active"
          >
            <FaPlay className="ml-1" />
          </button>
        )}

        <PlayerControls
          playback={{
            visible: controlsVisible || settingsOpen,
            playing,
            currentTime,
            duration,
            onSeek: handleSeek,
            onTogglePlayback: () => void togglePlayback(),
            onToggleFullscreen: () => void toggleFullscreen(),
          }}
          episode={{
            episode,
            episodeCount,
            onEpisodeChange: changeEpisode,
          }}
          audio={{
            volume,
            muted,
            onToggleMute: toggleMute,
            onVolumeChange: handleVolumeChange,
          }}
          settings={{
            open: settingsOpen,
            onOpenChange: setSettingsOpen,
            onSourcesMenuOpenChange: setSourcesMenuOpen,
            selectedProvider: provider,
            activeProvider,
            sources: sourcesQuery.data?.sources ?? [],
            sourcesLoading: sourcesQuery.isFetching,
            onSelectProvider: selectProvider,
            quality,
            qualities,
            onSelectQuality: selectQuality,
            playbackRate,
            onSelectPlaybackRate: selectPlaybackRate,
            portalContainer: containerRef.current ?? undefined,
          }}
        />
      </div>
    </section>
  );
};

export default AnimePlayer;