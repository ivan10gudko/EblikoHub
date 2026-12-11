import { useEffect, useRef, useState } from "react";
import { TitleTypeOptionsColors, type TitleType } from "~/entities/titleRecord";
import { Button } from "~/shared/ui/Button";
import { easedRotation, indexUnderPointer, pickWeightedIndex, spinTarget } from "./lib/spin";

export interface WheelSlice {
    titleId: number;
    titleName: string;
    type: TitleType;
    multiplier: number;
}

interface FortuneWheelProps {
    slices: WheelSlice[];
    spinDuration: number;
    canSpin?: boolean;
    hideSpin?: boolean;
    onSpinStart?: () => void;
    onSpinEnd?: (winner: WheelSlice) => void;
    onSliceClick?: (titleId: number) => void;
}

const SLICE_COLORS = [
    "var(--background-muted)",
    "var(--primary)",
    "color-mix(in srgb, var(--primary) 62%, white)",
];

const polar = (angleFromTop: number, radius: number) => {
    const radians = ((angleFromTop - 90) * Math.PI) / 180;
    return {
        x: 50 + radius * Math.cos(radians),
        y: 50 + radius * Math.sin(radians),
    };
};

const slicePath = (start: number, end: number, radius: number) => {
    const startPoint = polar(start, radius);
    const endPoint = polar(end, radius);
    const largeArc = end - start > 180 ? 1 : 0;
    return `M 50 50 L ${startPoint.x} ${startPoint.y} A ${radius} ${radius} 0 ${largeArc} 1 ${endPoint.x} ${endPoint.y} Z`;
};

const shorten = (name: string, count: number) => {
    const max = count > 20 ? 8 : count > 10 ? 12 : 18;
    return name.length > max ? `${name.slice(0, max - 1)}…` : name;
};

export const FortuneWheel = ({
    slices,
    spinDuration,
    canSpin = true,
    hideSpin = false,
    onSpinStart,
    onSpinEnd,
    onSliceClick,
}: FortuneWheelProps) => {
    const [rotation, setRotation] = useState(0);
    const [animating, setAnimating] = useState(false);
    const [lastWinner, setLastWinner] = useState<string | null>(null);
    const rotationRef = useRef(0);
    const frameRef = useRef<number | null>(null);
    const sliceKey = slices.map((slice) => slice.titleId).join("|");
    const previousKey = useRef(sliceKey);

    useEffect(() => {
        if (previousKey.current === sliceKey || animating) return;
        previousKey.current = sliceKey;
        rotationRef.current = 0;
        setRotation(0);
    }, [sliceKey, animating]);

    useEffect(() => {
        return () => {
            if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
        };
    }, []);

    const pointerIndex = indexUnderPointer(rotation, slices.length);
    const pointerTitle = slices[pointerIndex];
    const sliceAngle = slices.length > 0 ? 360 / slices.length : 360;

    const spin = () => {
        if (animating || !canSpin || slices.length < 2) return;
        const winnerIndex = pickWeightedIndex(slices.map((slice) => slice.multiplier));
        const from = rotationRef.current;
        const target = spinTarget(winnerIndex, slices.length, from);
        const durationMs = Math.max(spinDuration, 1) * 1000;
        const startedAt = performance.now();
        const winner = slices[winnerIndex];

        setAnimating(true);
        onSpinStart?.();

        const tick = (now: number) => {
            const progress = Math.min(1, (now - startedAt) / durationMs);
            const next = easedRotation(from, target, progress);
            rotationRef.current = next;
            setRotation(next);

            if (progress < 1) {
                frameRef.current = requestAnimationFrame(tick);
                return;
            }

            setAnimating(false);
            setLastWinner(winner.titleName);
            onSpinEnd?.(winner);
        };

        frameRef.current = requestAnimationFrame(tick);
    };

    return (
        <div className="flex flex-col items-center gap-3 w-full h-full min-h-0">
            <div className="h-12 shrink-0 flex items-center justify-center gap-2 text-center w-full px-4">
                <p className="text-lg sm:text-2xl font-black text-foreground truncate max-w-full">
                    {pointerTitle?.titleName ?? "No titles on the wheel"}
                </p>
                {pointerTitle && pointerTitle.multiplier > 1 && (
                    <span className="text-sm font-black text-primary shrink-0">{pointerTitle.multiplier}x</span>
                )}
            </div>

            {/* The wheel area fills the space left by its parent; the svg is the largest square that fits it. */}
            <div
                className="w-full flex-1 min-h-0 flex items-center justify-center max-lg:aspect-square max-lg:flex-none"
                style={{ containerType: "size" }}
            >
                <svg
                    viewBox="0 0 100 100"
                    className="drop-shadow-xl"
                    style={{ width: "min(100cqw, 100cqh)", height: "min(100cqw, 100cqh)" }}
                >
                    <circle cx="50" cy="50" r="48" fill="var(--background)" stroke="var(--primary)" strokeWidth="1.2" />
                    <g transform={`rotate(${rotation} 50 50)`}>
                        {slices.map((slice, index) => {
                            const start = index * sliceAngle;
                            const end = start + sliceAngle;
                            const mid = start + sliceAngle / 2;
                            const labelPoint = polar(mid, slices.length > 16 ? 30 : 33);
                            const badgePoint = polar(mid, 42);
                            const showLabel = sliceAngle >= 14;
                            const flip = mid > 90 && mid < 270;
                            const textRotation = flip ? mid + 180 : mid;

                            return (
                                <g key={slice.titleId}>
                                    <path
                                        d={slicePath(start, end, 46)}
                                        fill={SLICE_COLORS[index % SLICE_COLORS.length]}
                                        stroke="var(--background)"
                                        strokeWidth="0.4"
                                        className={animating ? "" : "cursor-pointer"}
                                        onClick={() => {
                                            if (animating) return;
                                            onSliceClick?.(slice.titleId);
                                        }}
                                    />
                                    {showLabel && (
                                        <text
                                            x={labelPoint.x}
                                            y={labelPoint.y}
                                            textAnchor="middle"
                                            dominantBaseline="middle"
                                            fontSize={slices.length > 18 ? 2.1 : 2.8}
                                            fontWeight={700}
                                            fill="currentColor"
                                            stroke="rgba(0,0,0,0.45)"
                                            strokeWidth="0.25"
                                            paintOrder="stroke"
                                            className={`pointer-events-none ${TitleTypeOptionsColors[slice.type] ?? "text-foreground"}`}
                                            transform={`rotate(${textRotation} ${labelPoint.x} ${labelPoint.y})`}
                                        >
                                            {shorten(slice.titleName, slices.length)}
                                        </text>
                                    )}
                                    {slice.multiplier > 1 && sliceAngle >= 16 && (
                                        <text
                                            x={badgePoint.x}
                                            y={badgePoint.y}
                                            textAnchor="middle"
                                            dominantBaseline="middle"
                                            fontSize="2.4"
                                            fontWeight={800}
                                            fill="var(--background)"
                                            className="pointer-events-none"
                                        >
                                            {slice.multiplier}x
                                        </text>
                                    )}
                                </g>
                            );
                        })}
                    </g>
                    <polygon points="50,1.5 46.2,7.2 53.8,7.2" fill="var(--primary)" />
                    <circle cx="50" cy="50" r="11" fill="var(--background)" stroke="var(--primary)" strokeWidth="0.8" />
                    <text
                        x="50"
                        y="50"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fontSize="4.2"
                        fontWeight={800}
                        fill="var(--primary)"
                    >
                        W
                    </text>
                </svg>
            </div>

            {!hideSpin && (
                <div className="shrink-0 flex flex-col items-center gap-1">
                    <Button type="button" variant="fill" onClick={spin} disabled={!canSpin || animating} className="min-w-36 h-12 text-base font-black">
                        {animating ? "Spinning..." : "Spin"}
                    </Button>
                    <p className="h-5 text-sm text-foreground-muted truncate max-w-full px-4">
                        {slices.length < 2
                            ? "Add at least two titles to spin."
                            : lastWinner
                              ? `Landed on ${lastWinner}`
                              : ""}
                    </p>
                </div>
            )}
        </div>
    );
};
