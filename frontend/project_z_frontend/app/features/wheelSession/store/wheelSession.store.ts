import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { TitleShort } from "~/entities/titleRecord";

export type WheelListTab = "titles" | "presets";

export interface WheelChampion {
    title: TitleShort;
    elimination: boolean;
}

interface WheelSessionState {
    champion: WheelChampion | null;
    setChampion: (champion: WheelChampion) => void;
    isSpinning: boolean;
    setSpinning: (value: boolean) => void;
    activeTab: WheelListTab;
    setActiveTab: (tab: WheelListTab) => void;
    editingPresetId: string | null;
    startPresetEdit: (presetId: string) => void;
    exitPresetEdit: () => void;
    eliminatedByUser: Record<string, number[]>;
    eliminate: (userId: string, titleId: number) => void;
    restore: (userId: string, titleId: number) => void;
    clearEliminated: (userId: string) => void;
    forgetEliminated: (userId: string, titleIds: number[]) => void;
}

export const useWheelSession = create<WheelSessionState>()(
    persist(
        (set) => ({
            champion: null,
            setChampion: (champion) => set({ champion }),
            isSpinning: false,
            setSpinning: (isSpinning) => set({ isSpinning }),
            activeTab: "titles",
            setActiveTab: (activeTab) => set({ activeTab }),
            editingPresetId: null,
            startPresetEdit: (editingPresetId) =>
                set({ editingPresetId, activeTab: "titles", isSpinning: false }),
            exitPresetEdit: () => set({ editingPresetId: null, activeTab: "presets" }),
            eliminatedByUser: {},
            eliminate: (userId, titleId) =>
                set((state) => {
                    const current = state.eliminatedByUser[userId] ?? [];
                    if (current.includes(titleId)) return state;
                    return {
                        eliminatedByUser: {
                            ...state.eliminatedByUser,
                            [userId]: [...current, titleId],
                        },
                    };
                }),
            restore: (userId, titleId) =>
                set((state) => {
                  const current = state.eliminatedByUser[userId] ?? [];
                  if (!current.includes(titleId)) return state;
                    return {
                        eliminatedByUser: {
                            ...state.eliminatedByUser,
                            [userId]: current.filter(id=> id!== titleId),
                        },
                    };
                }),
            clearEliminated: (userId) =>
                set((state) => ({
                    eliminatedByUser: { ...state.eliminatedByUser, [userId]: [] },
                })),
            forgetEliminated: (userId, titleIds) =>
                set((state) => {
                    const drop = new Set(titleIds);
                    const current = state.eliminatedByUser[userId] ?? [];
                    return {
                        eliminatedByUser: {
                            ...state.eliminatedByUser,
                            [userId]: current.filter((id) => !drop.has(id)),
                        },
                    };
                }),
        }),
        {
            name: "wheel-session",
            storage: createJSONStorage(() => sessionStorage),
            partialize: (state) => ({ eliminatedByUser: state.eliminatedByUser }),
        },
    ),
);
