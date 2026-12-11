import { useState } from "react";
import type { WheelCurrent } from "~/entities/wheel-current";
import type { TitleShort } from "~/entities/titleRecord";
import { useWheelPresets } from "~/entities/wheel-preset";
import { useDeletePreset } from "~/features/manageWheelPresets";
import { useLoadPreset } from "~/features/loadPresetToCurrent";
import { useSaveCurrentToPreset } from "~/features/saveCurrentToPreset";
import { useWheelSession } from "~/features/wheelSession";
import { Button } from "~/shared/ui/Button";
import { cn } from "~/shared/lib";

interface WheelPresetsPanelProps {
    userId: string | null;
    currentWheel?: WheelCurrent<TitleShort>;
}

export const WheelPresetsPanel = ({ userId, currentWheel }: WheelPresetsPanelProps) => {
    const { presets, isLoading } = useWheelPresets();
    const { saveCurrentToPreset, isLoading: isSaving } = useSaveCurrentToPreset();
    const { deletePreset, isLoading: isDeleting } = useDeletePreset();
    const { loadPreset, isLoading: isLoadingPreset } = useLoadPreset();
    const editingPresetId = useWheelSession((state) => state.editingPresetId);
    const startPresetEdit = useWheelSession((state) => state.startPresetEdit);
    const exitPresetEdit = useWheelSession((state) => state.exitPresetEdit);
    const clearEliminated = useWheelSession((state) => state.clearEliminated);
    const setActiveTab = useWheelSession((state) => state.setActiveTab);
    const [name, setName] = useState("");

    const save = () => {
        const trimmed = name.trim();
        if (!trimmed || !currentWheel) return;
        saveCurrentToPreset(currentWheel, trimmed);
        setName("");
    };

    return (
        <div className="flex flex-col gap-3 min-h-0 lg:flex-1">
            <h2 className="text-sm font-bold uppercase tracking-wide text-foreground px-1">Presets</h2>
            <div className="flex gap-2">
                <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Preset name"
                    className="flex-1 min-w-0 rounded-xl border border-border bg-transparent px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
                />
                <Button
                    type="button"
                    variant="fill"
                    disabled={!name.trim() || !currentWheel || isSaving}
                    onClick={save}
                >
                    Save
                </Button>
            </div>
            <p className="text-xs text-foreground-muted px-1">
                Saves the current wheel, including multipliers. Presets do not spin.
            </p>

            <div className="flex flex-col gap-2 overflow-y-auto min-h-0 flex-1 max-lg:max-h-[60vh] pr-1 custom-scrollbar">
                {isLoading && <p className="text-sm text-foreground-muted px-1">Loading presets...</p>}
                {!isLoading && (presets?.length ?? 0) === 0 && (
                    <p className="text-sm text-foreground-muted px-1 py-4">No presets yet.</p>
                )}
                {presets?.map((preset) => {
                    const active = preset.id === editingPresetId;
                    return (
                        <div
                            key={preset.id}
                            className={cn(
                                "rounded-xl border p-3 flex flex-col gap-2",
                                active ? "border-primary bg-primary/10" : "border-border bg-background/60",
                            )}
                        >
                            <div>
                                <p className="font-semibold text-sm truncate">{preset.name}</p>
                                <p className="text-xs text-foreground-muted">
                                    {preset.mode === "ELIMINATION" ? "Elimination" : "Instant"} · {preset.titlesCount} titles
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <Button
                                    type="button"
                                    variant="accept"
                                    className="h-9 px-3"
                                    disabled={preset.id.startsWith("temp-preset-")}
                                    onClick={() => startPresetEdit(preset.id)}
                                >
                                    Edit
                                </Button>
                                <Button
                                    type="button"
                                    variant="fill"
                                    className="h-9 px-3"
                                    disabled={isLoadingPreset || preset.id.startsWith("temp-preset-")}
                                    onClick={() =>
                                        loadPreset(preset.id, {
                                            onSuccess: () => {
                                                if (userId) clearEliminated(userId);
                                                exitPresetEdit();
                                                setActiveTab("titles");
                                            },
                                        })
                                    }
                                >
                                    Load
                                </Button>
                                <Button
                                    type="button"
                                    variant="altCancel"
                                    className="h-9 px-3"
                                    disabled={isDeleting}
                                    onClick={() => {
                                        deletePreset(preset.id);
                                        if (active) exitPresetEdit();
                                    }}
                                >
                                    Delete
                                </Button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
