import type { TitleShort, TitleType } from "~/entities/titleRecord";
import type { SortOrder } from "~/shared/types/api";
import type { Rating, Status } from "~/shared/types";
import type { WheelSortType } from "../store/wheelFilter.store";

export interface WheelFilterSnapshot {
    search: string;
    sortBy: WheelSortType;
    order: SortOrder;
    status?: Status;
    types: TitleType[];
}

export const overallRating = (rating?: Rating) => {
    if (!rating || !("overall" in rating) || typeof rating.overall !== "number") return null;
    return rating.overall;
};

const compareTitles = (left: TitleShort, right: TitleShort, sortBy: WheelSortType) => {
    if (sortBy === "titleName") {
        return left.titleName.localeCompare(right.titleName);
    }
    if (sortBy === "status") {
        return left.status.localeCompare(right.status);
    }
    if (sortBy === "createdAt" || sortBy === "customOrder") {
        return left.createdAt.localeCompare(right.createdAt);
    }
    return (overallRating(left.rating) ?? 0) - (overallRating(right.rating) ?? 0);
};

export const filterWheelTitles = <T extends { title: TitleShort }>(
    items: T[],
    filters: WheelFilterSnapshot,
) => {
    const search = filters.search.trim().toLowerCase();
    const filtered = items.filter((item) => {
        if (filters.status && item.title.status !== filters.status) return false;
        if (filters.types.length > 0 && !filters.types.includes(item.title.type)) return false;
        if (search && !item.title.titleName.toLowerCase().includes(search)) return false;
        return true;
    });

    const direction = filters.order === "asc" ? 1 : -1;
    return [...filtered].sort(
        (left, right) => direction * compareTitles(left.title, right.title, filters.sortBy),
    );
};

export const countWheelFacets = (titles: TitleShort[]) => {
    const statusCount: Record<string, number> = {};
    const typeCount: Record<string, number> = {};

    for (const title of titles) {
        statusCount[title.status] = (statusCount[title.status] ?? 0) + 1;
        typeCount[title.type] = (typeCount[title.type] ?? 0) + 1;
    }

    return { statusCount, typeCount };
};
