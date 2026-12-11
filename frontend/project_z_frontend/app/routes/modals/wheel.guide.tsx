import { useNavigate } from "react-router";
import { markWheelGuideSeen, WheelGuide } from "~/widgets/wheelGuide";
import { Modal } from "~/shared/ui/Modal";

export default function WheelGuideRoute() {
    const navigate = useNavigate();

    const handleClose = () => {
        markWheelGuideSeen();
        navigate("..", { replace: true });
    };

    return (
        <Modal isOpen onClose={handleClose} maxWidth="max-w-3xl">
            <WheelGuide onFinish={handleClose} />
        </Modal>
    );
}
