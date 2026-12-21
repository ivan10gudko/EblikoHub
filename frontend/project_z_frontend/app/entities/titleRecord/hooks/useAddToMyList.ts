import { useMutation, useQueryClient } from "@tanstack/react-query";
import { checkAuthAndRun } from "~/shared/helpers";
import { notify } from "~/shared/lib";
import { getSessionUserId } from "~/shared/lib/supabase";
import { Status } from "~/shared/types/Status";
import { getErrorMessage } from "~/shared/utils";
import { titleRecordService } from "../api/titleRecordService";

export const useAddToMyList = () => {
    const queryClient = useQueryClient();

    const addMutation = useMutation({
        mutationFn: async (sourceTitleId: number) => {
            const [source, currentUserId] = await Promise.all([
                titleRecordService.getById(sourceTitleId),
                getSessionUserId(),
            ]);

            if (source.userId === currentUserId) {
                throw new Error("This title is already in your list");
            }

            return titleRecordService.post({
                apiTitleId: source.apiTitleId,
                titleName: source.titleName,
                titleType: source.titleType,
                imageUrl: source.imageUrl,
                status: Status.DEFAULT,
                description: "",
                pinned: false,
            });
        },
        onSuccess: (created) => {
            queryClient.invalidateQueries({ queryKey: ["titles"] });
            queryClient.invalidateQueries({ queryKey: ["titleRecord"] });
            notify.success(`"${created.titleName}" added to your list`);
        },
        onError: (error: unknown) => {
            notify.error(getErrorMessage(error, "Failed to add title to your list"));
        },
    });

    return {
        addToMyList: (sourceTitleId: number) =>
            checkAuthAndRun(() => addMutation.mutate(sourceTitleId)),
        isAdding: addMutation.isPending,
    };
};
