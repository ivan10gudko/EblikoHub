const STORAGE_KEY = "wheel-guide-seen";

export const WHEEL_GUIDE_PATH = "/wheel/guide";

export const hasSeenWheelGuide = (): boolean => {
    if (typeof window === "undefined") return true;
    try {
        return window.localStorage.getItem(STORAGE_KEY) === "1";
    } catch {
        return true;
    }
};

export const markWheelGuideSeen = (): void => {
    if (typeof window === "undefined") return;
    try {
        window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
        //  the guide may show again
    }
};
