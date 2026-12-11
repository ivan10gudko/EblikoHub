import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import type { SortOrder } from "~/shared/types/api";
import { cn } from "~/shared/lib";
import { Button } from "~/shared/ui/Button";
import { Select, type Option } from "~/shared/ui/Select/Select";
import { FilterSection, type FilterVariant } from "./FilterSection";

interface FilterSortProps<T extends string> {
    value: T;
    options: Option[];
    onChange: (value: T) => void;
    order: SortOrder;
    onToggleOrder: () => void;
    label?: string;
    variant?: FilterVariant;
}

export const FilterSort = <T extends string>({
    value,
    options,
    onChange,
    order,
    onToggleOrder,
    label = "Sort by",
    variant = "default",
}: FilterSortProps<T>) => {
    const compact = variant === "compact";
    const Arrow = order === "asc" ? KeyboardArrowUpIcon : KeyboardArrowDownIcon;

    return (
        <FilterSection label={label} variant={variant} className={compact ? "w-full" : undefined}>
            <div className={cn("flex gap-2", compact ? "items-center w-full" : "items-stretch")}>
                <div className="flex-1 min-w-0">
                    <Select
                        value={value}
                        options={options}
                        onChange={(next) => onChange(next as T)}
                        className={compact ? "w-full" : "flex-1 bg-transparent"}
                    />
                </div>
                <Button
                    type="button"
                    variant={compact ? "outline" : "accept"}
                    onClick={onToggleOrder}
                    className={
                        compact
                            ? "w-10 h-10 px-0 bg-background hover:bg-background-muted-hover rounded-lg transition-colors border-border flex items-center justify-center shrink-0"
                            : "h-auto w-10 px-0 shrink-0 bg-transparent hover:bg-transparent-muted-hover rounded-lg transition-colors"
                    }
                >
                    <Arrow
                        fontSize={compact ? "small" : undefined}
                        className={compact ? "text-foreground" : "text-primary hover:text-primary-hover"}
                        sx={compact ? undefined : { strokeWidth: 2, fontSize: 20 }}
                    />
                </Button>
            </div>
        </FilterSection>
    );
};
