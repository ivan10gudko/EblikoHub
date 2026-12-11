export type WheelMode = "ELIMINATION" | "INSTANT";

export const MIN_WHEEL_MULTIPLIER = 1;
export const MAX_WHEEL_MULTIPLIER = 5;
export const MIN_SPIN_DURATION = 1;
export const MAX_SPIN_DURATION = 20;

export interface WheelTitleMultiplierUpdate {
    titleId: number;
    multiplier: number;
}

export const cycleWheelMultiplier = (value: number) =>
    value >= MAX_WHEEL_MULTIPLIER ? MIN_WHEEL_MULTIPLIER : value + 1;
