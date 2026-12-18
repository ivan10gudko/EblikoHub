import { useIsMutating } from "@tanstack/react-query";
import { useEffect } from "react";
import { useNavigate } from "react-router";
import { useCurrentWheel } from "~/entities/wheel-current";
import type { TitleShort } from "~/entities/titleRecord";
import { CREATE_CURRENT_WHEEL_KEY } from "~/features/manageCurrentWheel";
import { Button } from "~/shared/ui/Button";
import { WHEEL_GUIDE_PATH } from "~/shared/constants";
import { hasSeenWheelGuide } from "~/widgets/wheelGuide";
import { WheelOnboarding } from "~/widgets/wheelSetup";
import { WheelPageSkeleton } from "./WheelPageSkeleton";
import { WheelWorkspace } from "./WheelWorkspace";

export const WheelPage = () => {
    const navigate = useNavigate();
    const { wheelCurrent, isLoading, isError, isMissing, refetch } = useCurrentWheel<TitleShort>();
    const isCreating = useIsMutating({ mutationKey: CREATE_CURRENT_WHEEL_KEY }) > 0;

    // First visit (no wheel yet): show the guide modal once.
    useEffect(() => {
        if (isMissing && !hasSeenWheelGuide()) {
            navigate(WHEEL_GUIDE_PATH, { replace: true });
        }
    }, [isMissing, navigate]);

    if (isLoading) return <WheelPageSkeleton />;
    if (isMissing || isCreating) return <WheelOnboarding />;
    if (isError || !wheelCurrent) {
        return <WheelPageError refetch={refetch} />;
    }

    return <WheelWorkspace />;
};


const WheelPageError = ({ refetch }: { refetch: () => void }) => {
    return (
        <div className="min-h-[50vh] flex flex-col items-center justify-center gap-4">
            <p className="text-foreground">Could not load the wheel.</p>
            <Button type="button" variant="fill" onClick={() => void refetch()}>
                Try again
            </Button>
        </div>
    );
};