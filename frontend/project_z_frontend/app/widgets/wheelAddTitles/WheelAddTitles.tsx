import { useEffect, useState } from "react";
import type { TitleShort } from "~/entities/titleRecord";
import { useCurrentWheel } from "~/entities/wheel-current";
import { useWheelPreset } from "~/entities/wheel-preset";
import { useAuthStore } from "~/features/auth";
import { useAddTitlesToCurrent } from "~/features/manageCurrentWheel";
import { useAddTitlesToPreset } from "~/features/manageWheelPresets";
import { useTitleStats } from "~/features/titleFilter/hooks/useTitleStats";
import { WheelFilters } from "~/features/wheelFilter";
import { useWheelSession } from "~/features/wheelSession";
import { Button } from "~/shared/ui/Button";
import { TitleCatalogPicker } from "~/widgets/wheelOnboarding";

interface WheelAddTitlesProps {
    onClose: () => void;
}

export const WheelAddTitles = ({ onClose }: WheelAddTitlesProps) => {
    const userId = useAuthStore((state) => state.userId);
    const editingPresetId = useWheelSession((state) => state.editingPresetId);
    const { wheelCurrent, isLoading: currentLoading } = useCurrentWheel<TitleShort>();
    const { preset } = useWheelPreset<TitleShort>(editingPresetId ?? undefined);
    const { addTitles: addToCurrent } = useAddTitlesToCurrent();
    const { addTitles: addToPreset } = useAddTitlesToPreset();
    const { data: stats } = useTitleStats(userId);
    const [picked, setPicked] = useState<Map<number, TitleShort>>(new Map());

    const editing = Boolean(editingPresetId);
    const target = editing ? preset : wheelCurrent;
    const lockedIds = new Set((target?.titles ?? []).map((item) => item.title.titleId));

    useEffect(() => {
        if (!editing && !currentLoading && !wheelCurrent) onClose();
    }, [editing, currentLoading, wheelCurrent, onClose]);

    const confirm = () => {
        const nextTitles = [...picked.values()].filter((title) => !lockedIds.has(title.titleId));
        if (nextTitles.length > 0) {
            if (editingPresetId) addToPreset({ presetId: editingPresetId, titles: nextTitles });
            else addToCurrent(nextTitles);
        }
        onClose();
    };

    return (
        <div className="flex h-full min-h-0 flex-col gap-4">
            <div className="flex min-h-0 flex-1 flex-col gap-4 max-lg:overflow-y-auto lg:flex-row">
                <div className="shrink-0 rounded-2xl border border-border bg-card p-4 hide-scrollbar lg:w-72 lg:overflow-y-auto">
                    <WheelFilters bare statusCount={stats?.statusCount} typeCount={stats?.typeCount} />
                </div>
                <TitleCatalogPicker
                    userId={userId}
                    selected={picked}
                    onChange={setPicked}
                    lockedIds={lockedIds}
                    className="lg:min-h-0"
                    listClassName="max-lg:max-h-[60vh] lg:min-h-0 lg:flex-1"
                />
            </div>
            <div className="flex shrink-0 justify-end gap-3 border-t border-border pt-4">
                <Button type="button" variant="cancel" className="px-6" onClick={onClose}>
                    Cancel
                </Button>
                <Button type="button" variant="save" className="px-6" disabled={picked.size === 0} onClick={confirm}>
                    Add {picked.size}
                </Button>
            </div>
        </div>
    );
};
