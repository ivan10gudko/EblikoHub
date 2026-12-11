import { useNavigate } from "react-router";
import { Modal } from "~/shared/ui/Modal";
import { WheelAddTitles } from "~/widgets/wheelAddTitles";

export default function WheelAddRoute() {
    const navigate = useNavigate();
    const handleClose = () => navigate("..");

    return (
        <Modal isOpen onClose={handleClose} title="Add titles" maxWidth="max-w-5xl" className="h-[85vh]">
            <WheelAddTitles onClose={handleClose} />
        </Modal>
    );
}
