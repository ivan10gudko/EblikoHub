import { animate, motion, useMotionValue, useMotionValueEvent, type AnimationPlaybackControls } from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { TitleTypeOptionsColors } from "~/entities/titleRecord";
import { cn, pickWeightedIndex } from "~/shared/lib";
import { Button } from "~/shared/ui/Button";
import { LogoImg } from "~/shared/ui/Logo";
import { indexUnderPointer, spinTarget } from "../lib/spin";
import { SLICE_TRANSITION_SECONDS, useSliceTransition, type WheelSegment } from "../lib/useSliceTransition";
import { useSpaceKey } from "../lib/useSpaceKey";
import type { WheelSlice } from "../types";

interface FortuneWheelProps {
    slices: WheelSlice[];
    spinDuration: number;
    canSpin?: boolean;
    hideSpin?: boolean;
    onRestart?: () => void;
    onSpinStart?: () => void;
     onSpinEnd?: (winner: WheelSlice) => boolean | void;
}

const WIND_UP_DEGREES = 14;
const MIN_TANGENTIAL_ANGLE = 60;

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



const shorten = (name: string, angle: number) => {
  let max = 14;

  if (angle >= MIN_TANGENTIAL_ANGLE) {
    max = angle / 3
  }

  return name.length > max ? `${name.slice(0, max - 1)}…` : name;
};

const idsKey = (slices: WheelSlice[]) => slices.map((slice) => slice.titleId).join("|");

const segmentUnderPointer = (rotation: number, segments: WheelSegment[]) =>
    segments[indexUnderPointer(rotation, segments.map((segment) => segment.weight))];

interface Round {
    spun: WheelSlice[];
    winnerId: number;
}

export const FortuneWheel = ({
    slices,
    spinDuration,
    canSpin = true,
    hideSpin = false,
    onRestart,
    onSpinStart,
    onSpinEnd,
}: FortuneWheelProps) => {
    const rotation = useMotionValue(0);
    const pointerTilt = useMotionValue(0);
    const [pointedId, setPointedId] = useState<number | null>(null);
    const [animating, setAnimating] = useState(false);
    const [round, setRound] = useState<Round | null>(null);
    const [lastWinner, setLastWinner] = useState<string | null>(null);
    const controlsRef = useRef<AnimationPlaybackControls | null>(null);

    const currentKey = idsKey(slices);
    const spunKey = round ? idsKey(round.spun) : "";
    const remainingKey = round ? idsKey(round.spun.filter((slice) => slice.titleId !== round.winnerId)) : "";
    const winnerHeld = round !== null && !animating && currentKey === remainingKey;

    const latest = new Map(slices.map((slice) => [slice.titleId, slice]));
    const shown = round && (animating || winnerHeld) ? round.spun.map((slice) => latest.get(slice.titleId) ?? slice) : slices;
    const shownById = new Map(shown.map((slice) => [slice.titleId, slice]));
    const segments = useSliceTransition(shown);

    useEffect(() => {
        if (!round || animating || currentKey === spunKey || currentKey === remainingKey) return;
        setRound(null);
    }, [round, animating, currentKey, spunKey, remainingKey]);

    useEffect(() => () => controlsRef.current?.stop(), []);

    useLayoutEffect(() => {
        setPointedId(segmentUnderPointer(rotation.get(), segments)?.slice.titleId ?? null);
    }, [segments, rotation]);

    useMotionValueEvent(rotation, "change", (value) => {
        const next = segmentUnderPointer(value, segments)?.slice.titleId ?? null;
        if (next === pointedId) return;
        setPointedId(next);
        if (animating) animate(pointerTilt, [-22, 0], { duration: 0.18, ease: "easeOut" });
    });

    const pointed = segments.find((segment) => segment.slice.titleId === pointedId)?.slice;
    const pointerTitle = pointed && (shownById.get(pointed.titleId) ?? pointed);
    const totalWeight = segments.reduce((sum, segment) => sum + segment.weight, 0);
    const spinEnabled = !hideSpin && canSpin && !animating && slices.length >= 2;

    const spin = () => {
        if (!spinEnabled) return;
        const winnerIndex = pickWeightedIndex(slices.map((slice) => slice.multiplier));
        const winner = slices[winnerIndex];
        const duration = Math.max(spinDuration, 1);
        const from = rotation.get();
        const turns = Math.max(4, Math.round(duration));
        const target = spinTarget(winnerIndex, slices.length, from, turns);
        const windUp = Math.min(0.35 / duration, 0.15);

        setRound({ spun: slices, winnerId: winner.titleId });
        setAnimating(true);
        onSpinStart?.();

        controlsRef.current = animate(rotation, [from, from - WIND_UP_DEGREES, target], {
            duration,
            delay: winnerHeld ? SLICE_TRANSITION_SECONDS : 0,
            times: [0, windUp, 1],
            ease: ["easeOut", [0.2, 0.55, 0.12, 1]],
            onComplete: () => {
                setAnimating(false);
                setLastWinner(winner.titleName);
                if (!onSpinEnd?.(winner)) setRound(null);
            },
        });
    };

    const canRestart = !hideSpin && !animating && onRestart !== undefined;
    const pressEnabled = canRestart || spinEnabled;

    const press = () => {
        if (!canRestart) {
            spin();
            return;
        }
        setRound(null);
        setLastWinner(null);
        onRestart();
    };

    useSpaceKey(press, !hideSpin);

    let endAngle = 0;

    return (
        <div className="flex flex-col items-center gap-3 w-full h-full min-h-0">
            <div className="h-12 shrink-0 flex items-center justify-center gap-2 text-center w-full px-4">
                <p
                    className={cn(
                        "text-lg sm:text-2xl font-black truncate max-w-full",
                        pointerTitle ? TitleTypeOptionsColors[pointerTitle.type] : "text-foreground",
                    )}
                >
                    {pointerTitle?.titleName ?? "No titles on the wheel"}
                </p>
                {pointerTitle && pointerTitle.multiplier > 1 && (
                    <span className="text-sm font-black text-primary shrink-0">{pointerTitle.multiplier}x</span>
                )}
            </div>

            <div
                className="w-full flex-1 min-h-0 flex items-center justify-center max-lg:aspect-square max-lg:flex-none"
                style={{ containerType: "size" }}
            >
                <div
                    className="relative rounded-full shadow-xl"
                    style={{ width: "min(100cqw, 100cqh)", height: "min(100cqw, 100cqh)" }}
                >
                    <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
                        <circle cx="50" cy="50" r="48" fill="var(--background)" stroke="var(--primary)" strokeWidth="1.2" />
                    </svg>

                    <motion.div className="absolute inset-0" style={{ rotate: rotation }}>
                        <svg viewBox="0 0 100 100" className="h-full w-full">
                            {segments.map(({ slice: stored, color, weight }) => {
                                const slice = shownById.get(stored.titleId) ?? stored;
                                const sliceAngle = totalWeight > 0 ? (weight / totalWeight) * 360 : 0;
                                const start = endAngle;
                                const end = start + sliceAngle;
                                const mid = start + sliceAngle / 2;
                                endAngle = end;
                              
                              const shortenLabel = shorten(slice.titleName, sliceAngle);
                              const sizePadding = Number(shown.length > 18) * 2; 
                              const radius = sliceAngle > MIN_TANGENTIAL_ANGLE ? 30 : (36 + sizePadding) - shortenLabel.length / 2
                              console.log(radius)
                                const labelPoint = polar(mid,radius );
                                const badgePoint = polar(mid, 42);
                                const fade = { transition: `fill ${SLICE_TRANSITION_SECONDS}s` };

                                return (
                                    <g key={slice.titleId}>
                                        {sliceAngle >= 359.9 ? (
                                            <circle cx="50" cy="50" r="46" fill={color.fill} style={fade} />
                                        ) : (
                                            <path
                                                d={slicePath(start, end, 46)}
                                                fill={color.fill}
                                                stroke="var(--background)"
                                                strokeWidth="0.4"
                                                style={fade}
                                            />
                                        )}
                                        {sliceAngle >= 1 && (
                                            <text
                                                x={labelPoint.x}
                                                y={labelPoint.y}
                                                textAnchor="middle"
                                                dominantBaseline="middle"
                                                fontSize={shown.length > 18 ? 2.1 : 2.8}
                                                fontWeight={700}
                                                fill={color.ink}
                                                style={fade}
                                                transform={`rotate(${sliceAngle >= MIN_TANGENTIAL_ANGLE ? mid : mid+90} ${labelPoint.x} ${labelPoint.y})`}
                                            >
                                               {shortenLabel}
                                            </text>
                                        )}
                                        {slice.multiplier > 1 && (
                                            <text
                                                x={badgePoint.x}
                                                y={badgePoint.y}
                                                textAnchor="middle"
                                                dominantBaseline="middle"
                                                fontSize="2.8"
                                                fontWeight={900}
                                                fill={color.ink}
                                                style={fade}
                                                transform={`rotate(${sliceAngle >= MIN_TANGENTIAL_ANGLE ? mid : mid+90} ${badgePoint.x} ${badgePoint.y})`}
                                            >
                                                {slice.multiplier}x
                                            </text>
                                        )}
                                    </g>
                                );
                            })}
                            <circle cx="50" cy="50" r="11" fill="var(--background)" stroke="var(--primary)" strokeWidth="0.8" />
                            <LogoImg x="43" y="43" width="14" height="14" viewBox="660 257 400 400" className="text-primary" />
                        </svg>
                    </motion.div>

                    <motion.div
                        className="pointer-events-none absolute inset-0"
                        style={{ rotate: pointerTilt, transformOrigin: "50% 2%" }}
                    >
                        <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-md">
                            <polygon
                                points="45.8,0.8 54.2,0.8 50,9"
                                fill="var(--primary)"
                                stroke="var(--background)"
                                strokeWidth="0.6"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </motion.div>

                    <button
                        type="button"
                        onClick={press}
                        disabled={!pressEnabled}
                        aria-label={canRestart ? "Start over" : "Spin the wheel"}
                        className="absolute left-[39%] top-[39%] h-[22%] w-[22%] rounded-full transition enabled:cursor-pointer enabled:hover:bg-primary/10 enabled:hover:ring-4 enabled:hover:ring-primary/30 enabled:active:scale-95"
                    />
                </div>
            </div>

            {!hideSpin && (
                <div className="shrink-0 flex flex-col items-center gap-1">
                    <Button type="button" variant="fill" onClick={press} disabled={!pressEnabled} className="z-10 min-w-36 h-12 text-base font-black">
                        {animating ? "Spinning..." : canRestart ? "Start over" : "Spin"}
                    </Button>
                    <p className="h-5 text-sm text-foreground-muted truncate max-w-full px-4">
                        {slices.length < 2
                            ? lastWinner
                                ? `${slices[0]?.titleName ?? lastWinner} is left on the wheel.`
                                : "Add at least two titles to spin."
                            : lastWinner
                              ? `Landed on ${lastWinner}`
                              : "or press Space"}
                    </p>
                </div>
            )}
        </div>
    );
};
