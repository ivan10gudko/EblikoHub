import type { WheelMode } from "~/shared/types";
import { MAX_SPIN_DURATION, MIN_SPIN_DURATION } from "~/shared/types/wheel";
import { cn } from "~/shared/lib";

interface WheelSettingsProps {
    mode: WheelMode;
    spinDuration: number;
    onModeChange: (mode: WheelMode) => void;
    onDurationChange: (duration: number) => void;
    /** Drop the card chrome when the parent already provides a surface. */
    bare?: boolean;
}

const modes: Array<{ value: WheelMode; label: string; hint: string }> = [
    {
        value: "ELIMINATION",
        label: "Elimination",
        hint: "A 1x winner leaves the wheel and drops to the bottom of the list. A boosted winner only loses one multiplier step.",
    },
    {
        value: "INSTANT",
        label: "Instant",
        hint: "Winner always stays. A multiplier above 1x drops by one step.",
    },
];

export const WheelSettings = ({
    mode,
    spinDuration,
    onModeChange,
    onDurationChange,
    bare = false,
}: WheelSettingsProps) => {
    return (
        <div className={cn("flex flex-col gap-4", !bare && "p-4 bg-background/40 rounded-2xl border border-border")}>
            <label className="text-sm font-bold text-foreground uppercase px-1">Wheel settings</label>

            <div className="grid grid-cols-2 gap-2">
                {modes.map((option) => (
                    <button
                        key={option.value}
                        type="button"
                        onClick={() => onModeChange(option.value)}
                        className={cn(
                            "rounded-xl border px-3 py-2 text-sm font-semibold transition-colors",
                            mode === option.value
                                ? "border-primary bg-primary/15 text-primary"
                                : "border-border text-foreground-muted hover:border-primary/40",
                        )}
                    >
                        {option.label}
                    </button>
                ))}
            </div>
            <p className="text-xs text-foreground-muted px-1">
                {modes.find((option) => option.value === mode)?.hint}
            </p>

            <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between px-1">
                    <span className="text-sm font-bold text-foreground uppercase">Spin duration</span>
                    <span className="text-sm font-black text-primary">{spinDuration}s</span>
                </div>
                <input
                    type="range"
                    min={MIN_SPIN_DURATION}
                    max={MAX_SPIN_DURATION}
                    step={1}
                    value={spinDuration}
                    onChange={(event) => onDurationChange(Number(event.target.value))}
                    className="w-full accent-primary"
                    aria-label="Spin duration"
                />
                <div className="flex justify-between text-[11px] text-foreground-muted px-1">
                    <span>{MIN_SPIN_DURATION}s</span>
                    <span>{MAX_SPIN_DURATION}s</span>
                </div>
            </div>
        </div>
    );
};
