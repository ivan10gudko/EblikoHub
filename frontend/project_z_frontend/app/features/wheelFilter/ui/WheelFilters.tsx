import { titleTypeFilterOptions } from "~/entities/titleRecord";
import { cn } from "~/shared/lib";
import { Button } from "~/shared/ui/Button";
import {
    FilterCheckboxGroup,
    FilterSearch,
    FilterSort,
    FilterStatus,
} from "~/shared/ui/Filters";
import type { Option } from "~/shared/ui/Select/Select";
import { useWheelFilterStore, type WheelSortType } from "../store/wheelFilter.store";

const sortOptions: Option[] = [
    { label: "Rating", value: "rating" },
    { label: "Title", value: "titleName" },
    { label: "Date Added", value: "createdAt" },
    { label: "Status", value: "status" },
];

interface WheelFiltersProps {
    statusCount?: Record<string, number>;
    typeCount?: Record<string, number>;
    /** Drop the card chrome when the parent already provides a surface. */
    bare?: boolean;
}

export const WheelFilters = ({ statusCount, typeCount, bare = false }: WheelFiltersProps) => {
    const filters = useWheelFilterStore();

    return (
        <div
            className={cn(
                "flex flex-col gap-6",
                !bare && "p-4 bg-background/40 rounded-2xl shadow-sm border border-border pb-6",
            )}
        >
            <FilterSearch
                label="Search"
                value={filters.search}
                onSearch={filters.setSearch}
                onChange={filters.setSearch}
                minLength={0}
                placeholder="Search titles..."
                resetKey={filters.resetToken}
            />

            <FilterSort<WheelSortType>
                value={filters.sortBy}
                options={sortOptions}
                onChange={filters.setSort}
                order={filters.order}
                onToggleOrder={filters.toggleOrder}
            />

            <FilterStatus
                value={filters.status}
                onChange={filters.setStatus}
                counts={statusCount}
            />

            <FilterCheckboxGroup
                label="Title type"
                options={titleTypeFilterOptions}
                selected={filters.types}
                onToggle={filters.toggleType}
                counts={typeCount}
            />

            <Button onClick={filters.reset} variant="resetFilters" className="py-3 mt-1 w-full" type="button">
                Reset all filters
            </Button>
        </div>
    );
};
