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

export const indexUnderPointer = (rotation: number, weights: number[]) => {
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    const normalized = ((rotation % 360) + 360) % 360;
    let cursor = (((360 - normalized) % 360) / 360) * total;

    for (let index = 0; index < weights.length; index += 1) {
        cursor -= weights[index];
        if (cursor < 0) return index;
    }

    return weights.length - 1;
};

export const spinTarget = (winnerIndex: number, count: number, fromRotation: number, turns: number) => {
    const slice = 360 / count;
    const position = 0.5 + (Math.random() - 0.5) * 0.7;
    const landing = (360 - (winnerIndex + position) * slice) % 360;
    const normalizedLanding = (landing + 360) % 360;
    const currentMod = ((fromRotation % 360) + 360) % 360;
    let delta = normalizedLanding - currentMod;
    if (delta <= 0) delta += 360;
    return fromRotation + turns * 360 + delta;
};
