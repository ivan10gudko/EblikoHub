import { apiClient } from "~/shared/api";
import type { WheelTitleMultiplierUpdate } from "~/shared/types/wheel";
import type { CreateWheelCurrent, UpdateWheelCurrentSettings, WheelCurrent } from "../model/wheel.types";

interface WheelCurrentService {
    get<T = unknown>(): Promise<WheelCurrent<T>>;
    create<T = unknown>(current: CreateWheelCurrent): Promise<WheelCurrent<T>>;
    updateSettings<T = unknown>(settings: UpdateWheelCurrentSettings): Promise<WheelCurrent<T>>;
    loadPreset<T = unknown>(presetId: string): Promise<WheelCurrent<T>>;
    addTitles(titles: Array<{ titleId: number; multiplier?: number }>): Promise<void>;
    removeTitles(titleIds: Array<number>): Promise<void>;
    updateMultipliers(updates: Array<WheelTitleMultiplierUpdate>): Promise<void>;
}

export const WheelCurrentService: WheelCurrentService = {
    get: async <T = unknown>() => {
        const response = await apiClient.get<WheelCurrent<T>>("/wheel/settings");
        return response.data;
    },

    create: async <T = unknown>(current: CreateWheelCurrent) => {
        const response = await apiClient.post<WheelCurrent<T>>("/wheel/settings", current);
        return response.data;
    },

    updateSettings: async <T = unknown>(settings: UpdateWheelCurrentSettings) => {
        const response = await apiClient.patch<WheelCurrent<T>>("/wheel/settings", settings);
        return response.data;
    },

    loadPreset: async <T = unknown>(presetId: string) => {
        const response = await apiClient.post<WheelCurrent<T>>("/wheel/settings/load-preset", { presetId });
        return response.data;
    },

    addTitles: async (titles) => {
        await apiClient.post("/wheel/settings/titles", titles);
    },

    removeTitles: async (titleIds) => {
        await apiClient.delete("/wheel/settings/titles", { data: titleIds });
    },

    updateMultipliers: async (updates) => {
        await apiClient.patch("/wheel/settings/titles", updates);
    },
};
