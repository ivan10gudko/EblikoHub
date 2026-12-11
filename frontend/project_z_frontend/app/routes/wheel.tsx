import { Outlet } from "react-router";
import { WheelPage } from "~/pages/wheel";

export default function WheelRoute() {
    return (
        <>
            <WheelPage />
            <Outlet />
        </>
    );
}
