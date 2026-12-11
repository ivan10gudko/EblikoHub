import type { ReactNode } from "react";
import { getBackendCount } from "~/shared/helpers";
import type { Status } from "~/shared/types";
import { statusFilterStyles, statusOptionsFilters } from "~/shared/types/Status";
import { StatusButton } from "~/shared/ui/StatusButton";
import { FilterSection, type FilterVariant } from "./FilterSection";

interface FilterStatusProps {
    value: Status | undefined;
    onChange: (status: Status | undefined) => void;
    /** Per-status counts from the backend. */
    counts?: Record<string, number>;
    showCount?: boolean;
    action?: ReactNode;
    variant?: FilterVariant;
}

export const FilterStatus = ({
    value,
    onChange,
    counts,
    showCount = true,
    action,
    variant,
}: FilterStatusProps) => {
    const totalCount = counts ? Object.values(counts).reduce((sum, count) => sum + count, 0) : 0;

    return (
        <FilterSection label="Status" action={action} variant={variant}>
            <div className="flex flex-wrap gap-2">
                {statusOptionsFilters.map((option) => {
                    const styleKey = option.value ?? "ALL";
                    const styles = statusFilterStyles[styleKey] ?? statusFilterStyles.ALL;
                    const count =
                        option.value === undefined
                            ? totalCount
                            : getBackendCount(counts, option.value);

                    return (
                        <StatusButton
                            key={styleKey}
                            label={option.label}
                            count={showCount ? count : undefined}
                            isActive={(value ?? undefined) === (option.value ?? undefined)}
                            onClick={() => onChange(option.value)}
                            className={styles.text}
                            activeClassName={styles.active}
                            inactiveClassName={styles.inactive}
                        />
                    );
                })}
            </div>
        </FilterSection>
    );
};
