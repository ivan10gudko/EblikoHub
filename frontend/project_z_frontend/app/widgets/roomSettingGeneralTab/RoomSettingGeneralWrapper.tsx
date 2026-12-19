import { useState } from "react";
import { RoomRole, type Room } from "~/entities/room";
import { ToggleSwitch } from "~/shared/ui/Switch";
import { RoomSettingGeneralReadOnlyTab } from "./RoomSettingReadOnlyTab";
import { RoomSettingGeneralTab } from "./roomSettingGeneralTab";

interface RoomSettingGeneralTabProps {
    room: Room;
    role: RoomRole | undefined;
}

const CAN_EDIT_ROLES: RoomRole[] = [RoomRole.OWNER, RoomRole.ADMIN];

export const RoomSettingGeneralWrapper = ({ room, role }: RoomSettingGeneralTabProps) => {
    const [isEditMode, setIsEditMode] = useState(false);

    if (!role || !CAN_EDIT_ROLES.includes(role)) {
        return <RoomSettingGeneralReadOnlyTab room={room} />;
    }

    const modeToggle = (
        <div className="flex items-center gap-2.5 shrink-0">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-foreground-muted">
                {isEditMode ? "Edit" : "View"}
            </span>
            <ToggleSwitch isActive={isEditMode} onToggle={setIsEditMode} />
        </div>
    );

    return isEditMode ? (
        <RoomSettingGeneralTab key={room.roomId} room={room} headerAction={modeToggle} />
    ) : (
        <RoomSettingGeneralReadOnlyTab room={room} headerAction={modeToggle} />
    );
};
