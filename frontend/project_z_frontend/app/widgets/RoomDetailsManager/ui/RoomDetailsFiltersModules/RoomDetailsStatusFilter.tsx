import { FilterStatus } from "~/shared/ui/Filters";
import { useRoomDetailsFilterStore } from "../../store/roomDetailsFilter.store";
import { RoomMineToggle } from "./RoomMineToggle";

interface RoomDetailsStatusFilterProps {
    isMember: boolean;
}

export const RoomDetailsStatusFilter = ({ isMember }: RoomDetailsStatusFilterProps) => {
    const { status, setStatus, isMyStatus, setIsMyStatus } = useRoomDetailsFilterStore();

    return (
        <FilterStatus
            value={status}
            onChange={setStatus}
            showCount={false}
            variant="compact"
            action={isMember && <RoomMineToggle isMine={isMyStatus} onToggle={setIsMyStatus} />}
        />
    );
};
