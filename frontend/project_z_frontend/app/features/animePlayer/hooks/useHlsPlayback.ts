import { useEffect, useRef, type RefObject } from "react";
import Hls from "hls.js";
import { getProxiedHlsUrl } from "../api/media.api";
import { notify } from "~/shared/lib/notify";
import {
  isHlsStreamUrl,
  logPlayerError,
  sanitizeDiagnostic,
  sortQualitiesDesc,
  type PlaybackRate,
} from "../helpers/playerControls.helpers";

interface UseHlsPlaybackOptions {
  videoRef: RefObject<HTMLVideoElement | null>;
  streamUrl: string | null;
  quality: number | null;
  playbackRate: PlaybackRate;
  playbackRetryNonce: number;
  onLoadingChange: (loading: boolean) => void;
  onErrorChange: (error: string | null) => void;
  onManifestQualitiesChange: (qualities: number[]) => void;
  onPlaybackReset: () => void;
}

export function useHlsPlayback({
  videoRef,
  streamUrl,
  quality,
  playbackRate,
  playbackRetryNonce,
  onLoadingChange,
  onErrorChange,
  onManifestQualitiesChange,
  onPlaybackReset,
}: UseHlsPlaybackOptions) {
  const hlsRef = useRef<Hls | null>(null);
  const playbackErrorReportedRef = useRef(false);
  const mediaRecoveryAttemptedRef = useRef(false);
  const networkRecoveryAttemptedRef = useRef(false);
  const playbackRateRef = useRef(playbackRate);

  playbackRateRef.current = playbackRate;

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !streamUrl) {
      onLoadingChange(false);
      return;
    }

    hlsRef.current?.destroy();
    hlsRef.current = null;
    playbackErrorReportedRef.current = false;
    mediaRecoveryAttemptedRef.current = false;
    networkRecoveryAttemptedRef.current = false;
    onLoadingChange(true);
    onErrorChange(null);
    onPlaybackReset();

    const isHls = isHlsStreamUrl(streamUrl);
    const playableUrl = isHls ? getProxiedHlsUrl(streamUrl) : streamUrl;

    const failPlayback = (error: unknown, context: Record<string, unknown> = {}) => {
      if (playbackErrorReportedRef.current) return;
      playbackErrorReportedRef.current = true;
      logPlayerError("Video playback", error, { ...context, isHls });
      onLoadingChange(false);
      onErrorChange("Failed to play video.");
      notify.error("Failed to play video.");
    };

    const loadingGuardTimer = window.setTimeout(() => {
      if (video.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) {
        failPlayback(new Error("Video loading timed out"), { stage: "loading-timeout", isHls });
      }
    }, 20000);

    if (isHls && Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: false,
      });
      hlsRef.current = hls;

      hls.on(Hls.Events.FRAG_LOADED, () => {
        window.clearTimeout(loadingGuardTimer);
        onLoadingChange(false);
      });

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        onLoadingChange(false);
        video.playbackRate = playbackRateRef.current;
        const available = sortQualitiesDesc(hls.levels.map((level) => level.height));
        if (available.length) onManifestQualitiesChange(available);

        if (quality !== null) {
          const index = hls.levels.findIndex((level) => level.height === quality);
          hls.currentLevel = index >= 0 ? index : -1;
        } else {
          hls.currentLevel = -1;
        }
      });

      hls.on(Hls.Events.ERROR, (_event, data) => {
        const status = data.response?.code;
        console.error("[AnimePlayer] HLS playback error:", {
          type: data.type,
          details: data.details,
          fatal: data.fatal,
          status,
          reason: data.reason ? sanitizeDiagnostic(data.reason) : undefined,
        });

        if (!data.fatal) return;

        if (data.type === Hls.ErrorTypes.MEDIA_ERROR && !mediaRecoveryAttemptedRef.current) {
          mediaRecoveryAttemptedRef.current = true;
          hls.recoverMediaError();
          return;
        }

        if (data.type === Hls.ErrorTypes.NETWORK_ERROR && !networkRecoveryAttemptedRef.current) {
          networkRecoveryAttemptedRef.current = true;
          hls.startLoad();
          return;
        }

        window.clearTimeout(loadingGuardTimer);
        hls.stopLoad();
        failPlayback(new Error(data.reason ?? data.details), {
          hlsType: data.type,
          hlsDetails: data.details,
          status,
        });
      });

      hls.loadSource(playableUrl);
      hls.attachMedia(video);
    } else if (!isHls || video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = playableUrl;
      video.playbackRate = playbackRateRef.current;
      video.load();
    } else {
      window.clearTimeout(loadingGuardTimer);
      playbackErrorReportedRef.current = true;
      onLoadingChange(false);
      onErrorChange("Playback is not supported in this browser.");
      logPlayerError("HLS capability check", new Error("Native HLS and HLS.js are unavailable"));
      notify.error("Playback is not supported in this browser.");
    }

    return () => {
      window.clearTimeout(loadingGuardTimer);
      hlsRef.current?.destroy();
      hlsRef.current = null;
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, [
    onErrorChange,
    onLoadingChange,
    onManifestQualitiesChange,
    onPlaybackReset,
    playbackRetryNonce,
    quality,
    streamUrl,
    videoRef,
  ]);

  useEffect(() => {
    const hls = hlsRef.current;
    if (!hls) return;
    if (quality === null) {
      hls.currentLevel = -1;
      return;
    }
    const index = hls.levels.findIndex((level) => level.height === quality);
    hls.currentLevel = index >= 0 ? index : -1;
  }, [quality]);

  return { hlsRef, playbackErrorReportedRef };
}
