import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { TitleShort } from "~/entities/titleRecord";
import {
    WheelCurrentService,
    type WheelCurrent,
    wheelCurrentKeys,
} from "~/entities/wheel-current";
import { notify } from "~/shared/lib";
import type { WheelTitleMultiplierUpdate } from "~/shared/types/wheel";
import { getErrorMessage } from "~/shared/utils/getErrorMessage";

export const useUpdateCurrentMultipliers = () => {
    const queryClient = useQueryClient();
    const mutation = useMutation({
        mutationFn: async (updates: Array<WheelTitleMultiplierUpdate>) => {
            await WheelCurrentService.updateMultipliers(updates);
        },
        onMutate: async (updates) => {
            await queryClient.cancelQueries({ queryKey: wheelCurrentKeys.all });

            const previous = queryClient.getQueryData<WheelCurrent<TitleShort>>(wheelCurrentKeys.all);
            const nextMultiplier = new Map(updates.map((update) => [update.titleId, update.multiplier]));

            queryClient.setQueryData<WheelCurrent<TitleShort>>(
                wheelCurrentKeys.all,
                (old: WheelCurrent<TitleShort> | undefined) => {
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

            return { previous };
        },
        onError: (error, _variables, context) => {
            if (context?.previous) {
                queryClient.setQueryData(wheelCurrentKeys.all, context.previous);
            }
            console.error("Failed to update wheel multipliers:", error);
            notify.error(getErrorMessage(error, "Failed to update wheel multipliers."));
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: wheelCurrentKeys.all });
        },
    });

    return {
        updateMultipliers: mutation.mutate,
        isLoading: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
};
