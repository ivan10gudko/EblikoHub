import { titleTypeFilterOptions } from "~/entities/titleRecord";
import { Button } from "~/shared/ui/Button";
import {
  FilterCheckboxGroup,
  FilterSearch,
  FilterSort,
  FilterStatus,
} from "~/shared/ui/Filters";
import type { Option } from "~/shared/ui/Select/Select";
import { useTitleFilterStore, type TitleSortType } from "../store/titleFilter.store";

const sortOptions: Option[] = [
  { label: "Rating", value: "rating" },
  { label: "Title", value: "titleName" },
  { label: "Date Added", value: "createdAt" },
  { label: "Status", value: "status" },
  { label: "Custom Order", value: "customOrder" },
  { label: "Average Rating", value: "avgRating" },
];

interface TitleFiltersProps {
  statusCount?: Record<string, number>;
  typeCount?: Record<string, number>;
  compact?: boolean;
}

export const TitleFilters = ({
  statusCount,
  typeCount,
  compact = false,
}: TitleFiltersProps) => {
  const filters = useTitleFilterStore();

  return (
    <div
      className={`flex flex-col gap-6 ${
        compact
          ? "p-0 bg-transparent border-0 max-h-[70vh] overflow-y-auto hide-scrollbar pr-1"
          : "p-4 bg-background/40 rounded-2xl shadow-sm border border-border max-h-[calc(100vh-106px)] sm:max-h-[calc(100vh-130px)] overflow-y-auto pb-6 hide-scrollbar"
      }`}
    >
      <FilterSearch
        value={filters.search}
        onSearch={filters.setSearch}
        resetKey={filters.search}
      />

      <FilterSort<TitleSortType>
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

      <div className="flex flex-col gap-6">
        <FilterCheckboxGroup
          label="Title Type"
          options={titleTypeFilterOptions}
          selected={filters.types}
          onToggle={filters.toggleType}
          counts={typeCount}
        />

        <Button
          onClick={filters.reset}
          variant="resetFilters"
          className="py-3 mt-1 w-full"
        >
          Reset all filters
        </Button>
      </div>
    </div>
  );
};
