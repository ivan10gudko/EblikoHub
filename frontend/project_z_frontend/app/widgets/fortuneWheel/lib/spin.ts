export const pickWeightedIndex = (weights: number[]) => {
    if (weights.length === 0) return 0;
    const total = weights.reduce((sum, weight) => sum + Math.max(weight, 1), 0);
    let cursor = Math.random() * total;

    for (let index = 0; index < weights.length; index += 1) {
        cursor -= Math.max(weights[index], 1);
        if (cursor <= 0) return index;
    }

    return weights.length - 1;
};

export const indexUnderPointer = (rotation: number, count: number) => {
    if (count <= 0) return 0;
    const slice = 360 / count;
    const normalized = ((rotation % 360) + 360) % 360;
    const fromTop = (360 - normalized) % 360;
    return Math.min(count - 1, Math.floor(fromTop / slice));
};

const easeOutCubic = (progress: number) => 1 - Math.pow(1 - progress, 3);

export const spinTarget = (winnerIndex: number, count: number, fromRotation: number) => {
    const slice = 360 / count;
    const landing = (360 - (winnerIndex + 0.5) * slice) % 360;
    const normalizedLanding = (landing + 360) % 360;
    const currentMod = ((fromRotation % 360) + 360) % 360;
    let delta = normalizedLanding - currentMod;
    if (delta <= 0) delta += 360;
    const extraTurns = 6;
    return fromRotation + extraTurns * 360 + delta;
};

export const easedRotation = (from: number, to: number, progress: number) =>
    from + (to - from) * easeOutCubic(Math.min(1, Math.max(0, progress)));
