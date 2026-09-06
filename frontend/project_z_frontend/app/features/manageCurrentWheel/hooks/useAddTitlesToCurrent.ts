import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { TitleRecord } from "~/entities/titleRecord";
import {
    WheelCurrentService,
    type WheelCurrent,
    wheelCurrentKeys,
} from "~/entities/wheel-current";
import { notify } from "~/shared/lib";
import { getErrorMessage } from "~/shared/utils/getErrorMessage";

export const useAddTitlesToCurrent = () => {
    const queryClient = useQueryClient();
    const mutation = useMutation({
        mutationFn: async (titles: TitleRecord[]) => {
            await WheelCurrentService.addTitles(titles.map(({ titleId }) => ({ titleId })));
        },
        onMutate: async (titles) => {
            await queryClient.cancelQueries({ queryKey: wheelCurrentKeys.all });

            const previous = queryClient.getQueryData<WheelCurrent<TitleRecord>>(wheelCurrentKeys.all);
            const now = new Date().toISOString();

            queryClient.setQueryData<WheelCurrent<TitleRecord>>(
                wheelCurrentKeys.all,
                (old: WheelCurrent<TitleRecord> | undefined) => {
                    if (!old) return old;

                    const existingIds = new Set(old.titles.map((config) => config.title.titleId));

                    const newTitles = titles
                        .filter((title) => !existingIds.has(title.titleId))
                        .map((title) => ({
                            title,
                            createdAt: now,
                        }));

                    return {
                        ...old,
                        titles: [...old.titles, ...newTitles],
                        updatedAt: now,
                    };
                },
            );

            return { previous };
        },
        onError: (error, _variables, context) => {
            if (context?.previous) {
                queryClient.setQueryData(wheelCurrentKeys.all, context.previous);
            }
            console.error("Failed to add titles to current wheel:", error);
            notify.error(getErrorMessage(error, "Failed to add titles to current wheel."));
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: wheelCurrentKeys.all });
        },
    });

    return {
        addTitles: mutation.mutate,
        isLoading: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
};
