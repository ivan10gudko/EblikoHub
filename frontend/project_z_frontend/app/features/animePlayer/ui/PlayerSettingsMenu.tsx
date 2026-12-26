import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { FaCheck, FaChevronRight, FaCog } from "react-icons/fa";
import type { AnimeSourceOptionDto } from "../model/media.types";
import {
  PLAYBACK_RATE_MAX,
  PLAYBACK_RATE_MIN,
  PLAYBACK_RATE_PRESETS,
  PLAYBACK_RATE_STEP,
  normalizePlaybackRate,
  type PlaybackRate,
} from "../helpers/playerControls.helpers";

const menuContentClass =
  "z-[3000] min-w-44 rounded-md border border-border bg-card p-1 text-sm text-foreground shadow-xl data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95";
const menuItemClass =
  "flex min-h-10 w-full cursor-pointer items-center justify-between rounded px-3 py-2 text-left text-foreground outline-none transition-colors hover:bg-background-muted focus:bg-background-muted data-[highlighted]:bg-background-muted";

interface PlayerSettingsMenuProps {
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

export const PlayerSettingsMenu: React.FC<PlayerSettingsMenuProps> = ({
  open,
  onOpenChange,
  onSourcesMenuOpenChange,
  selectedProvider,
  activeProvider,
  sources,
  sourcesLoading,
  onSelectProvider,
  quality,
  qualities,
  onSelectQuality,
  playbackRate,
  onSelectPlaybackRate,
  portalContainer,
}) => (
  <DropdownMenu.Root
    open={open}
    onOpenChange={(nextOpen) => {
      onOpenChange(nextOpen);
      if (!nextOpen) onSourcesMenuOpenChange(false);
    }}
    modal={false}
  >
    <DropdownMenu.Trigger asChild>
      <button
        type="button"
        aria-label="Player settings"
        className="grid h-10 w-10 shrink-0 place-items-center rounded transition-colors hover:bg-foreground/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
      >
        <FaCog />
      </button>
    </DropdownMenu.Trigger>

    <DropdownMenu.Portal container={portalContainer}>
      <DropdownMenu.Content
        align="end"
        side="top"
        sideOffset={8}
        className={menuContentClass}
      >
        <SourceSubMenu
          selectedProvider={selectedProvider}
          activeProvider={activeProvider}
          sources={sources}
          loading={sourcesLoading}
          portalContainer={portalContainer}
          onOpenChange={onSourcesMenuOpenChange}
          onSelect={onSelectProvider}
        />
        <QualitySubMenu
          quality={quality}
          qualities={qualities}
          portalContainer={portalContainer}
          onSelect={onSelectQuality}
        />
        <SpeedSubMenu
          playbackRate={playbackRate}
          portalContainer={portalContainer}
          onSelect={onSelectPlaybackRate}
        />
      </DropdownMenu.Content>
    </DropdownMenu.Portal>
  </DropdownMenu.Root>
);

interface SourceSubMenuProps {
  selectedProvider: string | null;
  activeProvider: string | null;
  sources: AnimeSourceOptionDto[];
  loading: boolean;
  portalContainer: HTMLElement | undefined;
  onOpenChange: (open: boolean) => void;
  onSelect: (provider: string | null) => void;
}

const SourceSubMenu: React.FC<SourceSubMenuProps> = ({
  selectedProvider,
  activeProvider,
  sources,
  loading,
  portalContainer,
  onOpenChange,
  onSelect,
}) => {
  const isAutoSelected = selectedProvider === null;

  return (
    <DropdownMenu.Sub onOpenChange={onOpenChange}>
      <DropdownMenu.SubTrigger className={menuItemClass}>
        <span>Source</span>
        <span className="ml-4 flex items-center gap-2 text-xs text-foreground-muted">
          {selectedProvider ?? activeProvider ?? "Auto"}
          <FaChevronRight className="text-[10px]" />
        </span>
      </DropdownMenu.SubTrigger>
      <DropdownMenu.Portal container={portalContainer}>
        <DropdownMenu.SubContent sideOffset={6} className={menuContentClass}>
          <DropdownMenu.Item
            onSelect={() => onSelect(null)}
            className={`${menuItemClass} ${isAutoSelected ? "text-primary" : ""}`}
          >
            <span>Auto</span>
            {isAutoSelected && <FaCheck className="text-xs" />}
          </DropdownMenu.Item>

          {loading && (
            <div className="px-3 py-2 text-xs text-foreground-muted">Loading sources...</div>
          )}

          {!loading &&
            sources.map((src) => {
              const normalizedSrc = src.name.toLowerCase();
              const isManualSelected =
                !isAutoSelected && normalizedSrc === selectedProvider.toLowerCase();
              const isEffectiveCurrent =
                normalizedSrc === (activeProvider ?? "").toLowerCase();

              return (
                <DropdownMenu.Item
                  key={src.name}
                  disabled={!src.isAvailable}
                  onSelect={() => onSelect(src.name)}
                  className={`${menuItemClass} ${isManualSelected ? "text-primary" : ""} disabled:opacity-40`}
                >
                  <span className="flex items-center gap-2">
                    <span>{src.name}</span>
                    {isEffectiveCurrent && (
                      <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[10px] uppercase text-primary">
                        current
                      </span>
                    )}
                  </span>
                  {isManualSelected && <FaCheck className="text-xs" />}
                </DropdownMenu.Item>
              );
            })}
        </DropdownMenu.SubContent>
      </DropdownMenu.Portal>
    </DropdownMenu.Sub>
  );
};

interface QualitySubMenuProps {
  quality: number | null;
  qualities: number[];
  portalContainer: HTMLElement | undefined;
  onSelect: (quality: number | null) => void;
}

const QualitySubMenu: React.FC<QualitySubMenuProps> = ({
  quality,
  qualities,
  portalContainer,
  onSelect,
}) => (
  <DropdownMenu.Sub>
    <DropdownMenu.SubTrigger className={menuItemClass}>
      <span>Quality</span>
      <span className="ml-4 flex items-center gap-2 text-xs text-foreground-muted">
        {quality === null ? "Auto" : `${quality}p`}
        <FaChevronRight className="text-[10px]" />
      </span>
    </DropdownMenu.SubTrigger>
    <DropdownMenu.Portal container={portalContainer}>
      <DropdownMenu.SubContent sideOffset={6} className={menuContentClass}>
        <DropdownMenu.Item
          onSelect={() => onSelect(null)}
          className={`${menuItemClass} ${quality === null ? "text-primary" : ""}`}
        >
          <span>Auto</span>
          {quality === null && <FaCheck className="text-xs" />}
        </DropdownMenu.Item>
        {qualities.map((item) => (
          <DropdownMenu.Item
            key={item}
            onSelect={() => onSelect(item)}
            className={`${menuItemClass} ${quality === item ? "text-primary" : ""}`}
          >
            <span>{item}p</span>
            {quality === item && <FaCheck className="text-xs" />}
          </DropdownMenu.Item>
        ))}
        {!qualities.length && (
          <div className="px-3 py-2 text-xs text-foreground-muted">
            Adaptive quality from the source
          </div>
        )}
      </DropdownMenu.SubContent>
    </DropdownMenu.Portal>
  </DropdownMenu.Sub>
);

interface SpeedSubMenuProps {
  playbackRate: PlaybackRate;
  portalContainer: HTMLElement | undefined;
  onSelect: (rate: number) => void;
}

const SpeedSubMenu: React.FC<SpeedSubMenuProps> = ({
  playbackRate,
  portalContainer,
  onSelect,
}) => {
  const normalizedRate = normalizePlaybackRate(playbackRate);

  return (
    <DropdownMenu.Sub>
      <DropdownMenu.SubTrigger className={menuItemClass}>
        <span>Speed</span>
        <span className="ml-4 flex items-center gap-2 text-xs text-foreground-muted">
          {normalizedRate}x
          <FaChevronRight className="text-[10px]" />
        </span>
      </DropdownMenu.SubTrigger>
      <DropdownMenu.Portal container={portalContainer}>
        <DropdownMenu.SubContent
          sideOffset={6}
          className={`${menuContentClass} w-64 p-3`}
        >
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="text-foreground-muted">Custom speed</span>
            <span className="font-medium tabular-nums text-primary">{normalizedRate}x</span>
          </div>

          <input
            aria-label="Playback speed"
            type="range"
            min={PLAYBACK_RATE_MIN}
            max={PLAYBACK_RATE_MAX}
            step={PLAYBACK_RATE_STEP}
            value={normalizedRate}
            onPointerDown={(event) => event.stopPropagation()}
            onKeyDown={(event) => event.stopPropagation()}
            onChange={(event) => onSelect(normalizePlaybackRate(Number(event.target.value)))}
            className="h-2 w-full cursor-pointer accent-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
          />

          <div className="mt-1 flex justify-between text-[10px] tabular-nums text-foreground-muted">
            <span>{PLAYBACK_RATE_MIN}x</span>
            <span>1x</span>
            <span>2x</span>
            <span>{PLAYBACK_RATE_MAX}x</span>
          </div>

          <div className="mt-3 grid grid-cols-4 gap-1">
            {PLAYBACK_RATE_PRESETS.map((rate) => {
              const isActive = Math.abs(normalizedRate - rate) < 0.01;
              return (
                <button
                  key={rate}
                  type="button"
                  onClick={() => onSelect(rate)}
                  className={`rounded px-1.5 py-1 text-xs tabular-nums transition-colors ${
                    isActive
                      ? "bg-primary font-medium text-background"
                      : "bg-background-muted text-foreground hover:bg-foreground/15"
                  }`}
                >
                  {rate}x
                </button>
              );
            })}
          </div>
        </DropdownMenu.SubContent>
      </DropdownMenu.Portal>
    </DropdownMenu.Sub>
  );
};