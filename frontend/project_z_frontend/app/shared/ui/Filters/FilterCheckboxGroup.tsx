import type { ReactNode } from "react";
import { getBackendCount } from "~/shared/helpers";
import { cn } from "~/shared/lib";
import { Checkbox } from "~/shared/ui/CheckBox";
import { FilterSection, type FilterVariant } from "./FilterSection";

export interface FilterCheckboxOption<T extends string> {
    value: T;
    label: string; 
    color?: string;
}

interface FilterCheckboxGroupProps<T extends string> {
    label: string;
    options: FilterCheckboxOption<T>[];
    selected: T[];
    onToggle: (value: T) => void;
    counts?: Record<string, number>;
    showCount?: boolean;
    action?: ReactNode;
    variant?: FilterVariant;
}

export const FilterCheckboxGroup = <T extends string>({
    label,
    options,
    selected,
    onToggle,
    counts,
    showCount = true,
    action,
    variant = "default",
}: FilterCheckboxGroupProps<T>) => {
    const compact = variant === "compact";

    return (
        <FilterSection label={label} action={action} variant={variant}>
            <div className={cn(compact ? "grid grid-cols-2 gap-2" : "flex flex-col gap-2 px-1")}>
                {options.map((option) => (
                    <Checkbox
                        key={option.value}
                        label={option.label}
                        checked={selected.includes(option.value)}
                        onChange={() => onToggle(option.value)}
                        labelClassName={cn(
                            option.color ?? "text-foreground",
                            compact && "font-medium text-sm",
                        )}
                        count={showCount ? getBackendCount(counts, option.value) : undefined}
                    />
                ))}
            </div>
        </FilterSection>
    );
};
