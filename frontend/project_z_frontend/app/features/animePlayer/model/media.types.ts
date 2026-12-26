export type MediaLanguage = "ENG" | "RU";
export type TranslationType = "Sub" | "Dub" | "Voiceover";

export interface VoiceOptionDto {
  id: string;
  authorName: string;
  language: MediaLanguage;
  type: TranslationType;
  providerName: string;
  sourceAnimeId?: string | null;
}

export interface AnimeVoicesQueryDto {
  malId: number;
  language: MediaLanguage;
  title?: string | null;
  titleEnglish?: string | null;
  year?: number | null;
  episodesCount?: number | null;
  shikimoriId?: string | null;
  provider?: string | null;
}

export interface EpisodeStreamQueryDto {
  language: MediaLanguage;
  type: TranslationType;
  provider?: string | null;
  voiceId?: string | null;
  sourceAnimeId?: string | null;
  quality?: number | null;
}

export interface EpisodeStreamResponseDto {
  streamUrl: string;
  availableQualities?: number[] | null;
  selectedQuality?: number | null;
}

export interface AnimeSourceOptionDto {
  name: string;
  isDefault: boolean;
  isAvailable: boolean;
}

export interface AnimeSourcesResponseDto {
  language: string;
  defaultProvider: string | null;
  sources: AnimeSourceOptionDto[];
}
