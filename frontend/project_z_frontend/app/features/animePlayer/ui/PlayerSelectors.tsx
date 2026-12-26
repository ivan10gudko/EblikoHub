import { Select, type Option } from "~/shared/ui/Select";
import type { MediaLanguage, VoiceOptionDto } from "../model/media.types";

interface PlayerSelectorsProps {
  language: MediaLanguage;
  onLanguageChange: (language: MediaLanguage) => void;
  voices: VoiceOptionDto[];
  voice: VoiceOptionDto | null;
  voicesLoading: boolean;
  onVoiceChange: (voice: VoiceOptionDto | null) => void;
  episode: number;
  episodeCount: number;
  onEpisodeChange: (episode: number) => void;
}

const languageOptions: Option[] = [
  { value: "ENG", label: "English" },
  { value: "RU", label: "Russian" },
];

const getVoiceKey = (voice: VoiceOptionDto) => `${voice.providerName}::${voice.id}`;

export function PlayerSelectors({
  language,
  onLanguageChange,
  voices,
  voice,
  voicesLoading,
  onVoiceChange,
  episode,
  episodeCount,
  onEpisodeChange,
}: PlayerSelectorsProps) {
  const voiceOptions: Option[] = voices.map((item) => ({
    value: getVoiceKey(item),
    label: `${item.authorName} · ${item.type}`,
  }));
  const episodeOptions: Option[] = Array.from({ length: episodeCount }, (_, index) => {
    const number = index + 1;
    return { value: number, label: `Episode ${number}` };
  });

  return (
    <div className="mb-3 grid gap-2 sm:grid-cols-3">
      <Select
        label="Language"
        options={languageOptions}
        value={language}
        onChange={(value) => onLanguageChange(value as MediaLanguage)}
        className="h-10 rounded-md border-border bg-card px-3 text-sm"
      />
      <Select
        label="Voice / translation"
        options={voiceOptions}
        value={voice ? getVoiceKey(voice) : ""}
        onChange={(value) => onVoiceChange(voices.find((item) => getVoiceKey(item) === value) ?? null)}
        placeholder={voicesLoading ? "Loading voices..." : voices.length ? "Select a voice" : "No voices available"}
        disabled={voicesLoading || voices.length === 0}
        className="h-10 rounded-md border-border bg-card px-3 text-sm"
        listClassName="max-h-60"
      />
      <Select
        label="Episode"
        options={episodeOptions}
        value={episode}
        onChange={(value) => onEpisodeChange(Number(value))}
        placeholder={episodeCount ? "Select an episode" : "No episodes available"}
        disabled={!voice || episodeCount === 0}
        className="h-10 rounded-md border-border bg-card px-3 text-sm"
        listClassName="max-h-60"
      />
    </div>
  );
}
