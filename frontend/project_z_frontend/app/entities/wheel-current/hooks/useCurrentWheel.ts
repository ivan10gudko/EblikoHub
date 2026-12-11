import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { WheelCurrentService } from "../api/wheelCurrentService";
import { wheelCurrentKeys } from "../model/wheelCurrent.keys";
import type { WheelCurrent } from "../model/wheel.types";

const isNotFound = (error: unknown) =>
    axios.isAxiosError(error) && error.response?.status === 404;

export const useCurrentWheel = <T = unknown>() => {
    const query = useQuery<WheelCurrent<T>>({
        queryKey: wheelCurrentKeys.all,
        queryFn: async () => WheelCurrentService.get<T>(),
        staleTime: Infinity,
        retry: (failureCount, error) => !isNotFound(error) && failureCount < 2,
    });

    const missing = !query.data && isNotFound(query.error);

    return {
        wheelCurrent: query.data,
        isLoading: query.isLoading,
        isError: query.isError && !missing,
        isMissing: missing,
        error: query.error,
        refetch: query.refetch,
    };
};
