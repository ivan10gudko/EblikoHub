import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { TitleShort } from "~/entities/titleRecord";
import {
    WheelPresetService,
    type WheelPreset,
    wheelPresetKeys,
} from "~/entities/wheel-preset";
import { notify } from "~/shared/lib";
import type { WheelTitleMultiplierUpdate } from "~/shared/types/wheel";
import { getErrorMessage } from "~/shared/utils/getErrorMessage";

export const useUpdatePresetMultipliers = () => {
    const queryClient = useQueryClient();
    const mutation = useMutation({
        mutationFn: async ({
            presetId,
            updates,
        }: {
            presetId: string;
            updates: Array<WheelTitleMultiplierUpdate>;
        }) => {
            await WheelPresetService.updateMultipliers(presetId, updates);
        },
        onMutate: async ({ presetId, updates }) => {
            await queryClient.cancelQueries({ queryKey: wheelPresetKeys.detail(presetId) });

            const previousDetail = queryClient.getQueryData<WheelPreset<TitleShort>>(
                wheelPresetKeys.detail(presetId),
            );
            const nextMultiplier = new Map(updates.map((update) => [update.titleId, update.multiplier]));

            queryClient.setQueryData<WheelPreset<TitleShort>>(
                wheelPresetKeys.detail(presetId),
                (old: WheelPreset<TitleShort> | undefined) => {
                    if (!old) return old;
                    return {
                        ...old,
                        updatedAt: new Date().toISOString(),
                        titles: old.titles.map((config) => {
                            const multiplier = nextMultiplier.get(config.title.titleId);
                            if (multiplier === undefined) return config;
                            return { ...config, multiplier };
                        }),
                    };
                },
            );

            return { previousDetail, presetId };
        },
        onError: (error, _variables, context) => {
            if (context?.previousDetail && context.presetId) {
                queryClient.setQueryData(
                    wheelPresetKeys.detail(context.presetId),
                    context.previousDetail,
                );
            }
            console.error("Failed to update preset multipliers:", error);
            notify.error(getErrorMessage(error, "Failed to update preset multipliers."));
        },
        onSettled: (_data, _error, variables) => {
            if (variables?.presetId) {
                queryClient.invalidateQueries({ queryKey: wheelPresetKeys.detail(variables.presetId) });
            }
        },
    });

    return {
        updateMultipliers: mutation.mutate,
        isLoading: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
};
