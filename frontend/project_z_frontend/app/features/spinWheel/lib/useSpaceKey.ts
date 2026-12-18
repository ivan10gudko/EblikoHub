import { useEffect, useRef } from "react";

const TEXT_FIELDS =
    "textarea, select, [contenteditable='true'], input:not([type='checkbox']):not([type='radio']):not([type='range']):not([type='button'])";
const CONTROLS = "button, a, input, [role='button'], [role='checkbox'], [role='switch'], [role='menuitem'], [role='tab']";

export const useSpaceKey = (onPress: () => void, enabled: boolean) => {
    const onPressRef = useRef(onPress);
    onPressRef.current = onPress;

    useEffect(() => {
        if (!enabled) return;
        let keyboardNavigation = false;

        const onPointerDown = () => {
            keyboardNavigation = false;
        };

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Tab") keyboardNavigation = true;
            if (event.code !== "Space" || event.defaultPrevented) return;
            if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;

            const target = event.target instanceof HTMLElement ? event.target : null;
            if (target?.closest(TEXT_FIELDS)) return;
            if (document.querySelector("[data-modal]")) return;
            if (keyboardNavigation && target?.closest(CONTROLS)) return;

            event.preventDefault();
            if (event.repeat) return;
            target?.blur();
            onPressRef.current();
        };

        window.addEventListener("keydown", onKeyDown);
        window.addEventListener("pointerdown", onPointerDown);
        return () => {
            window.removeEventListener("keydown", onKeyDown);
            window.removeEventListener("pointerdown", onPointerDown);
        };
    }, [enabled]);
};
