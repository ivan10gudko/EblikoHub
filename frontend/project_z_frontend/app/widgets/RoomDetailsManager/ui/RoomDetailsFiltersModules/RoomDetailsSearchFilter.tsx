import { FilterSearch } from "~/shared/ui/Filters";
import { useRoomDetailsFilterStore } from "../../store/roomDetailsFilter.store";

export const RoomDetailsSearchFilter = () => {
    const { search, setSearch } = useRoomDetailsFilterStore();

    return (
        <FilterSearch
            label="Search Titles"
            value={search}
            onSearch={setSearch}
            debounceMs={400}
            variant="compact"
        />
    );
};
