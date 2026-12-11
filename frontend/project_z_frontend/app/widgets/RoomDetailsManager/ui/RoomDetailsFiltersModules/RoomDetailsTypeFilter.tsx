import { titleTypeFilterOptions } from "~/entities/titleRecord";
import { FilterCheckboxGroup } from "~/shared/ui/Filters";
import { useRoomDetailsFilterStore } from "../../store/roomDetailsFilter.store";
import { RoomMineToggle } from "./RoomMineToggle";

interface RoomDetailsTypeFilterProps {
    isMember: boolean;
}

export const RoomDetailsTypeFilter = ({ isMember }: RoomDetailsTypeFilterProps) => {
    const { types, toggleType, isMyTypes, setIsMyTypes } = useRoomDetailsFilterStore();

    return (
        <FilterCheckboxGroup
            label="Type"
            options={titleTypeFilterOptions}
            selected={types}
            onToggle={toggleType}
            showCount={false}
            variant="compact"
            action={isMember && <RoomMineToggle isMine={isMyTypes} onToggle={setIsMyTypes} />}
        />
    );
};
