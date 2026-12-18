import { useAuthStore } from "~/features/auth";
import { useWheelFilterStore } from "~/features/wheelFilter";
import { useWheelSession } from "~/features/wheelSession";
import { queryClient } from "~/shared/lib/queryClient";

// Many query keys (current wheel, presets, room requests) do not include the user id, so whatever
// one account loaded would be served to the next one until a page reload.
useAuthStore.subscribe((state, previous) => {
    if (!previous.userId || state.userId === previous.userId) return;

    queryClient.clear();
    useWheelFilterStore.getState().reset();
    useWheelSession.setState({ editingPresetId: null, champion: null, isSpinning: false, activeTab: "titles" });
});
