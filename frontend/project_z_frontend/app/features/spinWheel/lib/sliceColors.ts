export interface SliceColor {
    fill: string;
    ink: string;
}

const DARK_INK = "#1c1204";

const LIGHT_INK = "#ffffff";

const PALETTE: SliceColor[] = [
    { fill: "var(--wheel-orange)", ink: DARK_INK },
    { fill: "var(--wheel-gray-dark)", ink: LIGHT_INK },
    { fill: "var(--wheel-orange-light)", ink: DARK_INK },
    { fill: "var(--wheel-orange-burnt)", ink: LIGHT_INK },
    { fill: "var(--wheel-gray)", ink: LIGHT_INK },
    { fill: "var(--wheel-orange-soft)", ink: DARK_INK },
    { fill: "var(--wheel-orange-deep)", ink: DARK_INK },
];

export const sliceColor = (index: number, count: number) => {
    const repeatsFirst = index > 0 && index === count - 1 && index % PALETTE.length === 0;
    return PALETTE[repeatsFirst ? 1 : index % PALETTE.length];
};
