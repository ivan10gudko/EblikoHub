import { animate } from "framer-motion";
import { useLayoutEffect, useRef, useState } from "react";
import type { WheelSlice } from "../types";
import { sliceColor, type SliceColor } from "./sliceColors";

export interface WheelSegment {
    slice: WheelSlice;
    color: SliceColor;
    weight: number;
}

export const SLICE_TRANSITION_SECONDS = 0.55;

const toSegments = (slices: WheelSlice[]): WheelSegment[] =>
    slices.map((slice, index) => ({ slice, color: sliceColor(index, slices.length), weight: 1 }));

const sliceIds = (segments: WheelSegment[]) => segments.map((segment) => segment.slice.titleId).join("|");

const withLeaving = (previous: WheelSegment[], target: WheelSegment[]) => {
    const merged = [...target];
    const staying = new Set(target.map((segment) => segment.slice.titleId));
    let insertAt = 0;

    previous.forEach((segment) => {
        const index = merged.findIndex((item) => item.slice.titleId === segment.slice.titleId);
        if (index >= 0) {
            insertAt = index + 1;
            return;
        }
        if (!staying.has(segment.slice.titleId)) {
            merged.splice(insertAt, 0, segment);
            insertAt += 1;
        }
    });

    return merged;
};

export const useSliceTransition = (slices: WheelSlice[]) => {
    const [segments, setSegments] = useState(() => toSegments(slices));
    const segmentsRef = useRef(segments);
    const slicesRef = useRef(slices);
    slicesRef.current = slices;
    const key = slices.map((slice) => slice.titleId).join("|");

    useLayoutEffect(() => {
        const apply = (next: WheelSegment[]) => {
            segmentsRef.current = next;
            setSegments(next);
        };

        const previous = segmentsRef.current;
        const target = toSegments(slicesRef.current);
        const settled = sliceIds(previous) === sliceIds(target) && previous.every((segment) => segment.weight === 1);

        if (settled || previous.length === 0 || target.length === 0) {
            apply(target);
            return;
        }

        const staying = new Set(target.map((segment) => segment.slice.titleId));
        const startWeights = new Map(previous.map((segment) => [segment.slice.titleId, segment.weight]));
        const merged = withLeaving(previous, target);

        const controls = animate(0, 1, {
            duration: SLICE_TRANSITION_SECONDS,
            ease: "easeInOut",
            onUpdate: (progress) =>
                apply(
                    merged.map((segment) => {
                        const from = startWeights.get(segment.slice.titleId) ?? 0;
                        const to = staying.has(segment.slice.titleId) ? 1 : 0;
                        return { ...segment, weight: from + (to - from) * progress };
                    }),
                ),
            onComplete: () => apply(target),
        });

        return () => controls.stop();
    }, [key]);

    return segments;
};
