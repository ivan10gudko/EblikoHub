const UINT32_RANGE = 2 ** 32;

export const secureRandomInt = (max: number) => {
    const limit = UINT32_RANGE - (UINT32_RANGE % max);
    const buffer = new Uint32Array(1);
    do {
        crypto.getRandomValues(buffer);
    } while (buffer[0] >= limit);
    return buffer[0] % max;
};

export const pickWeightedIndex = (weights: number[]) => {
    if (weights.length === 0) return 0;
    const total = weights.reduce((sum, weight) => sum + Math.max(weight, 1), 0);
    let cursor = secureRandomInt(total);

    for (let index = 0; index < weights.length; index += 1) {
        cursor -= Math.max(weights[index], 1);
        if (cursor < 0) return index;
    }

    return weights.length - 1;
};
