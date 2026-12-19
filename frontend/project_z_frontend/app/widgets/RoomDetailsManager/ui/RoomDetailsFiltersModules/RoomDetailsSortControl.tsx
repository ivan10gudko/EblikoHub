import { RoomDetailsSortVariants } from "~/entities/room";
import { FilterSort } from "~/shared/ui/Filters";
import { useRoomDetailsFilterStore } from "../../store/roomDetailsFilter.store";

const roomSortOptions = [
    { label: "Name", value: RoomDetailsSortVariants.titleName },
    { label: "Average room rating", value: RoomDetailsSortVariants.avgRating },
    { label: "Room title date added", value: RoomDetailsSortVariants.createdAt },
];

export const RoomDetailsSortControl = () => {
    const { sortBy, setSort, order, toggleOrder } = useRoomDetailsFilterStore();

    return (
        <FilterSort<RoomDetailsSortVariants>
            label="Sort By"
            value={sortBy}
            options={roomSortOptions}
            onChange={setSort}
            order={order}
            onToggleOrder={toggleOrder}
            variant="compact"
        />
    );
};
