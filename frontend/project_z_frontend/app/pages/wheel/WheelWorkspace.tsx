import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import type { TitleShort } from "~/entities/titleRecord";
import type { WheelConfigTitle } from "~/entities/wheel-current";
import { useCurrentWheel } from "~/entities/wheel-current";
import { useWheelPreset } from "~/entities/wheel-preset";
import { useAuthStore } from "~/features/auth";
import {
    useRemoveTitlesFromCurrent,
    useUpdateCurrentMultipliers,
    useUpdateCurrentSettings,
} from "~/features/manageCurrentWheel";
import {
    useRemoveTitlesFromPreset,
    useUpdatePresetMultipliers,
    useUpdatePresetSettings,
} from "~/features/manageWheelPresets";
import { countWheelFacets, WheelFilters, WheelSettings } from "~/features/wheelFilter";
import { useWheelSession } from "~/features/wheelSession";
import { FortuneWheel, type WheelSlice } from "~/features/spinWheel";
import { WHEEL_ADD_PATH, WHEEL_GUIDE_PATH, WHEEL_WINNER_PATH } from "~/shared/constants";
import { useDebouncedCallback } from "~/shared/hooks/useDebouncedCallback";
import type { WheelMode } from "~/shared/types";
import { Button } from "~/shared/ui/Button";
import { FilterResponsiveWrapper } from "~/shared/ui/FilterResponsiveWrapper";
import { cn } from "~/shared/lib";
import { WheelPresetsPanel } from "~/widgets/wheelPresets";
import { WheelTitleList } from "~/widgets/wheelTitleList";

const NO_ELIMINATED: number[] = [];
const CELEBRATION_DELAY_MS = 1100;

const toSlice = (item: WheelConfigTitle<TitleShort>): WheelSlice => ({
    titleId: item.title.titleId,
    titleName: item.title.titleName,
    type: item.title.type,
    multiplier: item.multiplier ?? 1,
});

export const WheelWorkspace = () => {
    const navigate = useNavigate();
    const userId = useAuthStore((state) => state.userId);
    const { wheelCurrent } = useCurrentWheel<TitleShort>();
    const editingPresetId = useWheelSession((state) => state.editingPresetId);
    const activeTab = useWheelSession((state) => state.activeTab);
    const setActiveTab = useWheelSession((state) => state.setActiveTab);
    const isSpinning = useWheelSession((state) => state.isSpinning);
    const setSpinning = useWheelSession((state) => state.setSpinning);
    const exitPresetEdit = useWheelSession((state) => state.exitPresetEdit);
    const eliminatedIds = useWheelSession((state) =>
        userId ? (state.eliminatedByUser[userId] ?? NO_ELIMINATED) : NO_ELIMINATED,
    );
    const eliminate = useWheelSession((state) => state.eliminate);
    const restore = useWheelSession((state) => state.restore);
    const clearEliminated = useWheelSession((state) => state.clearEliminated);
    const forgetEliminated = useWheelSession((state) => state.forgetEliminated);
    const setChampion = useWheelSession((state) => state.setChampion);
    const celebrationRef = useRef<number | undefined>(undefined);

    const { preset, isLoading: presetLoading } = useWheelPreset<TitleShort>(editingPresetId ?? undefined);
    const { updateSettings } = useUpdateCurrentSettings();
    const { updateMultipliers: updateCurrentMultipliers } = useUpdateCurrentMultipliers();
    const { removeTitles: removeFromCurrent } = useRemoveTitlesFromCurrent();
    const { updateSettings: updatePresetSettings } = useUpdatePresetSettings();
    const { updateMultipliers: updatePresetMultipliers } = useUpdatePresetMultipliers();
    const { removeTitles: removeFromPreset } = useRemoveTitlesFromPreset();

    const editing = Boolean(editingPresetId);
    const source = editing ? preset : wheelCurrent;
    const titles = source?.titles ?? [];
    const mode = source?.mode ?? "ELIMINATION";
    const [duration, setDuration] = useState(source?.spinDuration ?? 5);
    const [presetName, setPresetName] = useState("");

    useEffect(() => {
        if (source?.spinDuration) setDuration(source.spinDuration);
    }, [source?.spinDuration, editingPresetId]);

    useEffect(() => {
        setPresetName(preset?.name ?? "");
    }, [preset?.id, preset?.name]);

    // Leaving the page mid-spin stops the animation, so the flag must not stay set.
    useEffect(() => () => setSpinning(false), [setSpinning]);

    const editingRef = useRef(editing);
    const modeRef = useRef(mode);
    const presetRef = useRef(preset);
    editingRef.current = editing;
    modeRef.current = mode;
    presetRef.current = preset;

    const saveSettings = (nextMode: WheelMode, nextDuration: number) => {
        if (editingRef.current) {
            const currentPreset = presetRef.current;
            if (!currentPreset) return;
            updatePresetSettings({
                presetId: currentPreset.id,
                name: currentPreset.name,
                mode: nextMode,
                spinDuration: nextDuration,
            });
            return;
        }
        if (userId && nextMode !== modeRef.current) clearEliminated(userId);
        updateSettings({ mode: nextMode, spinDuration: nextDuration });
    };

    const [debouncedDuration] = useDebouncedCallback((nextDuration: number) => {
        saveSettings(modeRef.current, nextDuration);
    }, 400);

    const eliminatedForView = editing ? [] : eliminatedIds;
    const eliminatedSet = new Set(eliminatedForView);
    const activeTitles = titles.filter((item) => !eliminatedSet.has(item.title.titleId));
    const slices = activeTitles.map(toSlice);
    const facets = countWheelFacets(titles.map((item) => item.title));

    useEffect(() => () => window.clearTimeout(celebrationRef.current), []);

    const celebrate = (titleId: number, elimination: boolean) => {
        const champion = titles.find((item) => item.title.titleId === titleId);
        if (!champion) return;
        setChampion({ title: champion.title, elimination });
        celebrationRef.current = window.setTimeout(() => navigate(WHEEL_WINNER_PATH), CELEBRATION_DELAY_MS);
    };

   const gameOver = !editing && titles.length >= 2 && activeTitles.length < 2;

    const restartGame = () => {
        window.clearTimeout(celebrationRef.current);
        if (userId) clearEliminated(userId);
    };

    const cycleMultiplier = (titleId: number, multiplier: number) => {
        if (isSpinning) return;
        if (editing && editingPresetId) {
            updatePresetMultipliers({ presetId: editingPresetId, updates: [{ titleId, multiplier }] });
            return;
        }
        updateCurrentMultipliers([{ titleId, multiplier }]);
    };

    const removeTitle = (titleId: number) => {
        if (editing && editingPresetId) {
            removeFromPreset({ presetId: editingPresetId, titleIds: [titleId] });
            return;
        }
        removeFromCurrent([titleId]);
        if (userId) forgetEliminated(userId, [titleId]);
  };

  const restoreTitle = (titleId: number) => {
    if (editing && editingPresetId) return;
    
    if (userId) restore(userId, titleId);
  }

    const handleSpinEnd = (winner : WheelSlice) => {
        setSpinning(false);
        if (!userId || editing) return;
        const boosted = winner.multiplier > 1;
        if (boosted) {
            updateCurrentMultipliers([
                { titleId: winner.titleId, multiplier: winner.multiplier - 1 },
            ]);
        }
        if (mode !== "ELIMINATION") {
            celebrate(winner.titleId, false);
            return;
        }
        if (boosted) return;
        eliminate(userId, winner.titleId);

        const remaining = slices.filter((slice) => slice.titleId !== winner.titleId);
        if (remaining.length !== 1) return true;
        celebrate(remaining[0].titleId, true);
    }

    return (
        <div className="flex flex-col lg:flex-row gap-4 p-4 sm:px-8 w-full max-w-[1400px] mx-auto lg:flex-1 lg:min-h-0 lg:overflow-hidden">
            <div className="lg:h-full lg:overflow-y-auto lg:shrink-0 hide-scrollbar lg:rounded-3xl lg:border lg:border-border lg:bg-card lg:p-4 lg:shadow">
            <FilterResponsiveWrapper pageTitle="Wheel">
        <div className="flex flex-col gap-6">
                    <WheelFilters bare statusCount={facets.statusCount} typeCount={facets.typeCount} />
                    <hr className="border-border" />
                    <WheelSettings
                        bare
                        mode={mode}
                        spinDuration={duration}
                        onModeChange={(nextMode) => saveSettings(nextMode, duration)}
                        onDurationChange={(nextDuration) => {
                            setDuration(nextDuration);
                            debouncedDuration(nextDuration);
                        }}
                    />
                </div>
            </FilterResponsiveWrapper>
            </div>

            <main className="flex-1 min-w-0 min-h-0 flex flex-col gap-4">
                {editing && (
                    <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/40 bg-primary/10 px-4 py-3">
                        <label className="flex flex-col gap-1 min-w-0 flex-1">
                            <span className="text-sm font-black text-primary">Editing preset</span>
                            <input
                                value={presetName}
                                disabled={!preset}
                                onChange={(event) => setPresetName(event.target.value)}
                                onBlur={() => {
                                    const trimmed = presetName.trim();
                                    if (!preset || !trimmed || trimmed === preset.name) {
                                        setPresetName(preset?.name ?? "");
                                        return;
                                    }
                                    updatePresetSettings({
                                        presetId: preset.id,
                                        name: trimmed,
                                        mode,
                                        spinDuration: duration,
                                    });
                                }}
                                className="bg-transparent text-sm font-semibold text-foreground outline-none border-b border-primary/40 focus:border-primary max-w-xs"
                                aria-label="Preset name"
                            />
                        </label>
                        <Button type="button" variant="accept" onClick={exitPresetEdit}>
                            Done
                        </Button>
                    </div>
                )}
                {editing && presetLoading ? (
                    <div className="mx-auto h-[420px] w-[420px] max-w-full rounded-full bg-card animate-pulse" />
                ) : (
                    <div className="flex-1 min-h-0">
                    <FortuneWheel
                        slices={slices}
                        spinDuration={duration}
                        canSpin={!editing && slices.length >= 2 && !isSpinning}
                        hideSpin={editing}
                        onRestart={gameOver ? restartGame : undefined}
                        onSpinStart={() => {
                            window.clearTimeout(celebrationRef.current);
                            setSpinning(true);
                        }}
                        onSpinEnd={handleSpinEnd}
                    />
                    </div>
                )}
            </main>

            <aside className="w-full lg:w-[340px] lg:shrink-0 lg:h-full lg:min-h-0 flex flex-col gap-3 lg:rounded-3xl lg:border lg:border-border lg:bg-card lg:p-4 lg:shadow">
                <div className="shrink-0 flex items-center gap-2">
                    <div className="flex-1 grid grid-cols-2 rounded-xl bg-background p-1 border border-border">
                        {(["titles", "presets"] as const).map((tab) => (
                            <button
                                key={tab}
                                type="button"
                                onClick={() => setActiveTab(tab)}
                                className={cn(
                                    "rounded-lg py-2 text-sm font-bold capitalize",
                                    activeTab === tab ? "bg-primary text-background" : "text-foreground-muted",
                                )}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                    <Link
                        to={WHEEL_GUIDE_PATH}
                        aria-label="How the wheel works"
                        title="How it works"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-foreground-muted hover:text-primary"
                    >
                        <HelpOutlineIcon sx={{ fontSize: 20 }} />
                    </Link>
                </div>
                {activeTab === "titles" ? (
                    <WheelTitleList
                        titles={titles}
                        eliminatedIds={eliminatedForView}
                        spinning={isSpinning}
                        onCycleMultiplier={cycleMultiplier}
                        onRestore={restoreTitle}
                        onRemove={removeTitle}
                        onRestart={restartGame}
                        onAdd={() => navigate(WHEEL_ADD_PATH)}
                    />
                ) : (
                    <WheelPresetsPanel userId={userId} currentWheel={wheelCurrent} />
                )}
            </aside>
        </div>
    );
};
