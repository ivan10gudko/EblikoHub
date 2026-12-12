import type { TitleType } from "~/entities/titleRecord";

export interface WheelSlice {
    titleId: number;
    titleName: string;
    type: TitleType;
    multiplier: number;
}
