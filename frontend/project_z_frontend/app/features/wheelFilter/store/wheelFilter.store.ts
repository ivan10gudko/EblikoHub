import { create } from "zustand";
import type { TitleType } from "~/entities/titleRecord";
import type { SortOrder } from "~/shared/types/api";
import type { Status } from "~/shared/types";

export type WheelSortType =
    | "rating"
    | "titleName"
    | "createdAt"
    | "status"
    | "customOrder"
    | "avgRating";

interface WheelFilterState {
    search: string;
    sortBy: WheelSortType;
    order: SortOrder;
    status?: Status;
    types: TitleType[];
    resetToken: number;
    setSearch: (value: string) => void;
    setSort: (sortBy: WheelSortType) => void;
    toggleOrder: () => void;
    setStatus: (status: Status | undefined) => void;
    toggleType: (type: TitleType) => void;
    reset: () => void;
}

const initialFilters = {
    search: "",
    sortBy: "rating" as WheelSortType,
    order: "desc" as SortOrder,
    status: undefined,
    types: [] as TitleType[],
};

export const useWheelFilterStore = create<WheelFilterState>()((set) => ({
    ...initialFilters,
    resetToken: 0,
    setSearch: (search) => set({ search }),
    setSort: (sortBy) => set({ sortBy }),
    toggleOrder: () =>
        set((state) => ({ order: state.order === "asc" ? "desc" : "asc" })),
    setStatus: (status) => set({ status }),
    toggleType: (type) =>
        set((state) => ({
            types: state.types.includes(type)
                ? state.types.filter((item) => item !== type)
                : [...state.types, type],
        })),
    reset: () =>
        set((state) => ({
            ...initialFilters,
            resetToken: state.resetToken + 1,
        })),
}));
