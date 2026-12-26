import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { getAnimeSources, getAnimeVoices, getEpisodeStream } from "../api/media.api";
import type {
  AnimeSourcesResponseDto,
  AnimeVoicesQueryDto,
  EpisodeStreamQueryDto,
  EpisodeStreamResponseDto,
  MediaLanguage,
  VoiceOptionDto,
} from "../model/media.types";

export const mediaQueryKeys = {
  all: ["media"] as const,
  sources: (language: MediaLanguage, preferredProvider?: string | null) =>
    ["media", "sources", language, preferredProvider ?? "auto"] as const,
  voices: (query: AnimeVoicesQueryDto) =>
    [
      "media",
      "voices",
      query.malId,
      query.language,
      query.titleEnglish,
      query.title,
      query.year,
      query.episodesCount,
      query.shikimoriId,
      query.provider ?? "auto",
    ] as const,
  stream: (sourceAnimeId: string, episodeNumber: number, query: EpisodeStreamQueryDto) =>
    [
      "media",
      "stream",
      sourceAnimeId,
      episodeNumber,
      query.language,
      query.type,
      query.provider,
      query.voiceId,
      query.sourceAnimeId,
      query.quality,
    ] as const,
};

const shouldRetryStreamError = (failureCount: number, error: unknown): boolean => {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    if (status === 400 || status === 404) return false;
  }

  return failureCount < 1;
};

export function useAnimeSources(
  language: MediaLanguage,
  preferredProvider?: string | null,
  enabled = true,
) {
  return useQuery<AnimeSourcesResponseDto>({
    queryKey: mediaQueryKeys.sources(language, preferredProvider),
    queryFn: ({ signal }) => getAnimeSources(language, preferredProvider, signal),
    enabled,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}

export function useAnimeVoices(query: AnimeVoicesQueryDto | null) {
  return useQuery<VoiceOptionDto[]>({
    queryKey: query ? mediaQueryKeys.voices(query) : ["media", "voices", "disabled"],
    queryFn: ({ signal }) => getAnimeVoices(query!, query?.provider ?? undefined, signal),
    enabled: Boolean(query),
    retry: 1,
  });
}

export function useEpisodeStream(
  sourceAnimeId: string | undefined,
  episodeNumber: number,
  query: EpisodeStreamQueryDto | null,
  enabled = true,
) {
  return useQuery<EpisodeStreamResponseDto>({
    queryKey:
      sourceAnimeId && query
        ? mediaQueryKeys.stream(sourceAnimeId, episodeNumber, query)
        : ["media", "stream", "disabled"],
    queryFn: ({ signal }) => getEpisodeStream(sourceAnimeId!, episodeNumber, query!, signal),
    enabled: Boolean(enabled && sourceAnimeId && query && episodeNumber > 0),
    retry: shouldRetryStreamError,
    staleTime: 60 * 1000,
  });
}
