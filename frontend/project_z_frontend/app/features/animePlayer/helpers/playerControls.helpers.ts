import type { EpisodeStreamQueryDto, VoiceOptionDto } from "../model/media.types";

export const PLAYBACK_RATE_MIN = 0.25;
export const PLAYBACK_RATE_MAX = 3;
export const PLAYBACK_RATE_STEP = 0.1;
export const PLAYBACK_RATE_PRESETS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 2.75, 3] as const;

export type PlaybackRate = number;


export const buildEpisodeStreamQuery = (
  voice: VoiceOptionDto,
  language: EpisodeStreamQueryDto["language"],
  sourceAnimeId: string,
  quality: number | null,
): EpisodeStreamQueryDto => ({
  language,
  type: voice.type,
  provider: voice.providerName,
  voiceId: voice.id,
  sourceAnimeId,
  quality,
});

export const getNextEpisodeNumber = (
  currentEpisode: number,
  totalEpisodes: number,
): number | null => (currentEpisode < totalEpisodes ? currentEpisode + 1 : null);

export const getPrevEpisodeNumber = (currentEpisode: number): number | null =>
  currentEpisode > 1 ? currentEpisode - 1 : null;

export const clampEpisodeNumber = (next: number, episodeCount: number): number =>
  Math.max(1, Math.min(episodeCount, next));

export const isHlsStreamUrl = (streamUrl: string): boolean =>
  /\.m3u8(?:$|[?])/i.test(streamUrl) || /m3u8/i.test(streamUrl);

export const sortQualitiesDesc = (values: number[]): number[] =>
  [...new Set(values.filter((value) => value > 0))].sort((a, b) => b - a);

export const normalizePlaybackRate = (rate: number): PlaybackRate => {
  if (!Number.isFinite(rate)) return 1;
  const clamped = Math.max(PLAYBACK_RATE_MIN, Math.min(PLAYBACK_RATE_MAX, rate));
  return Math.round(clamped * 100) / 100;
};

export const formatTime = (seconds: number): string => {
  if (!Number.isFinite(seconds)) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const rest = Math.floor(seconds % 60);
  return `${minutes}:${rest.toString().padStart(2, "0")}`;
};

export const sanitizeDiagnostic = (value: string): string =>
  value.replace(/https?:\/\/\S+/gi, "[url]");

export const logPlayerError = (
  operation: string,
  error: unknown,
  context: Record<string, unknown> = {},
): void => {
  const details = error && typeof error === "object" ? (error as Record<string, unknown>) : {};
  const response =
    details.response && typeof details.response === "object"
      ? (details.response as Record<string, unknown>)
      : {};
  const reason =
    typeof details.message === "string"
      ? sanitizeDiagnostic(details.message)
      : sanitizeDiagnostic(String(error ?? "Unknown error"));

  console.error(`[AnimePlayer] ${operation} failed:`, {
    ...context,
    errorType: typeof details.name === "string" ? details.name : typeof error,
    status: typeof response.status === "number" ? response.status : undefined,
    reason,
  });
};
