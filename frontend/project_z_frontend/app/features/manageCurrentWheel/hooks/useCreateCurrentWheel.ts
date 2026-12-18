import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type TitleRecord, type TitleShort } from "~/entities/titleRecord";
import {
    WheelCurrentService,
    type WheelCurrent,
    wheelCurrentKeys,
} from "~/entities/wheel-current";
import { notify } from "~/shared/lib";
import { getErrorMessage } from "~/shared/utils/getErrorMessage";

export const CREATE_CURRENT_WHEEL_KEY = ["wheel", "create"] as const;

type CreateCurrentWheelInput = {
    mode: WheelCurrent<TitleShort>["mode"];
    spinDuration: number;
    titles: Array<TitleRecord | TitleShort>;
};

export const useCreateCurrentWheel = () => {
    const queryClient = useQueryClient();
    const mutation = useMutation({
        mutationKey: CREATE_CURRENT_WHEEL_KEY,
        mutationFn: async (current: CreateCurrentWheelInput) => {
            return WheelCurrentService.create<TitleShort>({
                mode: current.mode,
                spinDuration: current.spinDuration,
                titles: current.titles.map((title) => ({ titleId: title.titleId })),
            });
        },
        onMutate: async () => {
            await queryClient.cancelQueries({ queryKey: wheelCurrentKeys.all });
        },
        onSuccess: (created) => {
            queryClient.setQueryData(wheelCurrentKeys.all, created);
        },
        onError: (error) => {
            console.error("Failed to create current wheel:", error);
            notify.error(getErrorMessage(error, "Failed to create current wheel."));
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: wheelCurrentKeys.all });
        },
    });

    return {
        createCurrentWheel: mutation.mutate,
        createCurrentWheelAsync: mutation.mutateAsync,
        isLoading: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
};
