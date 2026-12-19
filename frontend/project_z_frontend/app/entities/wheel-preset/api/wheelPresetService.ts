import { apiClient } from "~/shared/api";
import type { WheelTitleMultiplierUpdate } from "~/shared/types/wheel";
import type { CreateWheelPreset, UpdateWheelPresetSettings, WheelPreset, WheelPresetShort } from "../model/wheelPreset.types";

interface WheelPresetService {
    getAll(): Promise<Array<WheelPresetShort>>;
    getById<T = unknown>(id: string): Promise<WheelPreset<T>>;
    create<T = unknown>(preset: CreateWheelPreset): Promise<WheelPreset<T>>;
    delete(id: string): Promise<void>;
    updateSettings<T = unknown>(presetId: string, settings: UpdateWheelPresetSettings): Promise<WheelPreset<T>>;
    addTitles(presetId: string, titles: Array<{ titleId: number; multiplier?: number }>): Promise<void>;
    removeTitles(presetId: string, titleIds: Array<number>): Promise<void>;
    updateMultipliers(presetId: string, updates: Array<WheelTitleMultiplierUpdate>): Promise<void>;
}

export const WheelPresetService: WheelPresetService = {
    getAll: async () => {
        const response = await apiClient.get<Array<WheelPresetShort>>("/wheel/presets");
        return response.data;
    },

    getById: async <T = unknown>(id: string) => {
        const response = await apiClient.get<WheelPreset<T>>(`/wheel/presets/${id}`);
        return response.data;
    },

    create: async <T = unknown>(preset: CreateWheelPreset) => {
        const response = await apiClient.post<WheelPreset<T>>("/wheel/presets", preset);
        return response.data;
    },

    delete: async (id: string) => {
        await apiClient.delete(`/wheel/presets/${id}`);
    },

    updateSettings: async <T = unknown>(presetId: string, settings: UpdateWheelPresetSettings) => {
        const response = await apiClient.patch<WheelPreset<T>>(`/wheel/presets/${presetId}`, settings);
        return response.data;
    },

    addTitles: async (presetId, titles) => {
        await apiClient.post(`/wheel/presets/${presetId}/titles`, titles);
    },

    removeTitles: async (presetId, titleIds) => {
        await apiClient.delete(`/wheel/presets/${presetId}/titles`, { data: titleIds });
    },

    updateMultipliers: async (presetId, updates) => {
        await apiClient.patch(`/wheel/presets/${presetId}/titles`, updates);
    },
};
