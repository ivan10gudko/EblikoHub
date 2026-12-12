import { Navigate, useNavigate } from "react-router";
import { useAuthStore } from "~/features/auth";
import { useWheelSession } from "~/features/wheelSession";
import { Modal } from "~/shared/ui/Modal";
import { Fireworks, WheelWinner } from "~/widgets/wheelWinner";

export default function WheelWinnerRoute() {
    const navigate = useNavigate();
    const userId = useAuthStore((state) => state.userId);
    const champion = useWheelSession((state) => state.champion);
    const clearEliminated = useWheelSession((state) => state.clearEliminated);
    const handleClose = () => navigate("..", { replace: true });

    if (!champion) return <Navigate to=".." replace />;

    return (
        <Modal
            isOpen
            onClose={handleClose}
            maxWidth="max-w-md"
            background={
                <div className="pointer-events-none absolute inset-0 bg-black/70">
                    <Fireworks className="h-full w-full" />
                </div>
            }
        >
            <WheelWinner
                title={champion.title}
                elimination={champion.elimination}
                onClose={handleClose}
                onRestart={() => {
                    if (userId) clearEliminated(userId);
                    handleClose();
                }}
            />
        </Modal>
    );
}
