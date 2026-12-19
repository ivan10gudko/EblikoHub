import { ToggleSwitch } from "~/shared/ui/Switch";

interface RoomMineToggleProps {
    isMine: boolean;
    onToggle: (isMine: boolean) => void;
}

export const RoomMineToggle = ({ isMine, onToggle }: RoomMineToggleProps) => (
    <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground">{isMine ? "Mine" : "All"}</span>
        <ToggleSwitch isActive={isMine} onToggle={onToggle} />
    </div>
);
