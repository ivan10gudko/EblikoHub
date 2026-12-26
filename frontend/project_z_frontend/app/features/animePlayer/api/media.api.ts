import { mediaClient } from "~/shared/api";
import type {
  AnimeSourcesResponseDto,
  AnimeVoicesQueryDto,
  EpisodeStreamQueryDto,
  EpisodeStreamResponseDto,
  MediaLanguage,
  VoiceOptionDto,
} from "../model/media.types";

const normalizeStreamResponse = (
  raw: EpisodeStreamResponseDto | string,
): EpisodeStreamResponseDto => {
  if (typeof raw === "string") {
    return { streamUrl: raw.replace(/^"+|"+$/g, "").trim() };
  }

  return {
    ...raw,
    streamUrl: raw.streamUrl.trim(),
  };
};

export const getAnimeSources = async (
  language: MediaLanguage,
  preferredProvider?: string | null,
  signal?: AbortSignal,
): Promise<AnimeSourcesResponseDto> => {
  const { data } = await mediaClient.get<AnimeSourcesResponseDto>("/sources", {
    params: {
      language,
      preferredProvider: preferredProvider || undefined,
    },
    signal,
  });

  return data;
};

export const getAnimeVoices = async (
  query: AnimeVoicesQueryDto,
  provider?: string,
  signal?: AbortSignal,
): Promise<VoiceOptionDto[]> => {
  const effectiveProvider = provider ?? query.provider ?? undefined;
  const { data } = await mediaClient.get<VoiceOptionDto[]>("/voices", {
    params: {
      MalId: query.malId,
      Language: query.language,
      Title: query.title,
      TitleEnglish: query.titleEnglish,
      Year: query.year,
      EpisodesCount: query.episodesCount,
      ShikimoriId: query.shikimoriId,
      provider: effectiveProvider,
    },
    signal,
  });

  return data;
};

export const getEpisodeStream = async (
  sourceAnimeId: string,
  episodeNumber: number,
  query: EpisodeStreamQueryDto,
  signal?: AbortSignal,
): Promise<EpisodeStreamResponseDto> => {
  const { data } = await mediaClient.get<EpisodeStreamResponseDto | string>("/stream", {
    params: {
      sourceAnimeId,
      episodeNumber,
      Language: query.language,
      Type: query.type,
      Provider: query.provider || undefined,
      VoiceId: query.voiceId,
      SourceAnimeId: query.sourceAnimeId,
      Quality: query.quality,
    },
    signal,
  });

  return normalizeStreamResponse(data);
};

export const getProxiedHlsUrl = (streamUrl: string, referer?: string): string => {
  const baseUrl = mediaClient.defaults.baseURL || "";
  const url = new URL(streamUrl, baseUrl || undefined);
  const refParam = referer ? `&referer=${encodeURIComponent(referer)}` : "";
  return `${baseUrl}/proxy/hls?url=${encodeURIComponent(url.toString())}${refParam}`;
};
