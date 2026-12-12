import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import { useState } from "react";
import { Link } from "react-router";
import type { TitleShort } from "~/entities/titleRecord";
import { useAuthStore } from "~/features/auth";
import { useCreateCurrentWheel } from "~/features/manageCurrentWheel";
import { useWheelFilterStore, WheelFilters, WheelSettings } from "~/features/wheelFilter";
import { useTitleStats } from "~/features/titleFilter/hooks/useTitleStats";
import { cn } from "~/shared/lib";
import type { WheelMode } from "~/shared/types";
import { Button } from "~/shared/ui/Button";
import { FilterResponsiveWrapper } from "~/shared/ui/FilterResponsiveWrapper";
import { FortuneWheel, type WheelSlice } from "~/widgets/fortuneWheel";
import { WHEEL_GUIDE_PATH } from "~/widgets/wheelGuide";
import { NotEnoughTitles } from "./NotEnoughTitles";
import { TitleCatalogPicker } from "./TitleCatalogPicker";

const STEPS = ["Titles", "Settings"] as const;

const toSlices = (titles: TitleShort[]): WheelSlice[] =>
    titles.map((title) => ({
        titleId: title.titleId,
        titleName: title.titleName,
        type: title.type,
        multiplier: 1,
    }));

export const WheelOnboarding = () => {
    const userId = useAuthStore((state) => state.userId);
    const { data: stats, isLoading: statsLoading } = useTitleStats(userId);
    const resetFilters = useWheelFilterStore((state) => state.reset);
    const { createCurrentWheelAsync, isLoading } = useCreateCurrentWheel();
    const [step, setStep] = useState(0);
    const [selected, setSelected] = useState<Map<number, TitleShort>>(new Map());
    const [mode, setMode] = useState<WheelMode>("ELIMINATION");
    const [spinDuration, setSpinDuration] = useState(5);

    const selectedTitles = [...selected.values()];
     const watchlistSize = stats ? Object.values(stats.statusCount).reduce((sum, count) => sum + count, 0) : undefined;
    const tooFewTitles = watchlistSize !== undefined && watchlistSize < 2;

    const createWheel = async () => {
        await createCurrentWheelAsync({
            mode,
            spinDuration,
            titles: selectedTitles,
        });
        resetFilters();
    };

    if (statsLoading) {
        return <div className="m-4 h-[420px] flex-1 animate-pulse rounded-3xl bg-card sm:mx-6" />;
    }

    return (
        <div className="flex w-full max-w-[1400px] mx-auto flex-col gap-4 p-4 sm:px-8 lg:flex-1 lg:min-h-0 lg:overflow-hidden">
            <div className="relative z-10 flex shrink-0 items-center justify-between gap-3">
                <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-wide text-foreground-muted">
                    {!tooFewTitles && STEPS.map((label, index) => (
                        <span key={label} className={cn(index === step && "text-primary")}>
                            {index + 1}. {label}
                        </span>
                    ))}
                </div>
                <Link
                    to={WHEEL_GUIDE_PATH}
                    className="flex items-center gap-1 text-sm font-semibold text-foreground-muted hover:text-primary"
                >
                    <HelpOutlineIcon sx={{ fontSize: 18 }} />
                    How it works
                </Link>
            </div>

            {tooFewTitles && <NotEnoughTitles userId={userId} count={watchlistSize} />}

            {!tooFewTitles && step === 0 && (
               <div className="flex min-h-0 flex-1 flex-col gap-4 lg:grid lg:grid-cols-[auto_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)_auto]">
                    <div className="lg:min-h-0 lg:overflow-y-auto hide-scrollbar lg:rounded-3xl lg:border lg:border-border lg:bg-card lg:p-4 lg:shadow">
                        <FilterResponsiveWrapper pageTitle="Choose titles">
                            <WheelFilters bare statusCount={stats?.statusCount} typeCount={stats?.typeCount} />
                        </FilterResponsiveWrapper>
                    </div>
                    <TitleCatalogPicker
                        userId={userId}
                        selected={selected}
                        onChange={setSelected}
                        className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:min-h-0"
                        listClassName="lg:max-h-none lg:min-h-0 lg:flex-1"
                    />
                    <div className="flex shrink-0 justify-end lg:col-start-1 lg:row-start-2">
                        <Button
                            type="button"
                            variant="save"
                            className="h-12 lg:w-full"
                            disabled={selected.size < 2}
                            onClick={() => setStep(1)}
                        >
                            Next ({selected.size} selected)
                        </Button>
                    </div>
                </div>
            )}

            {!tooFewTitles && step === 1 && (
                <div className="flex min-h-0 flex-1 flex-col gap-4 lg:grid lg:grid-cols-[20rem_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)_auto] lg:gap-x-6">
                    <div className="flex w-full min-h-0 flex-col gap-4 lg:overflow-y-auto hide-scrollbar lg:rounded-3xl lg:border lg:border-border lg:bg-card lg:p-4 lg:shadow">
                        <WheelSettings
                            bare
                            mode={mode}
                            spinDuration={spinDuration}
                            onModeChange={setMode}
                            onDurationChange={setSpinDuration}
                        />
                        <p className="px-1 text-sm text-foreground-muted">
                            {selected.size} titles will start at 1x. Raise multipliers on the wheel after it is created.
                        </p>
                    </div>
                    <div className="min-h-0 w-full flex-1 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:-mt-9">
                        <FortuneWheel
                            slices={toSlices(selectedTitles)}
                            spinDuration={spinDuration}
                            canSpin={selectedTitles.length >= 2}
                        />
                    </div>
                    <div className="flex shrink-0 justify-between gap-3 lg:col-start-1 lg:row-start-2">
                        <Button type="button" variant="cancel" className="h-12" onClick={() => setStep(0)}>
                            Back
                        </Button>
                        <Button
                            type="button"
                            variant="save"
                            className="h-12"
                            disabled={isLoading || selected.size < 2}
                            onClick={() => {
                                void createWheel();
                            }}
                        >
                            {isLoading ? "Creating..." : "Create wheel"}
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
};
