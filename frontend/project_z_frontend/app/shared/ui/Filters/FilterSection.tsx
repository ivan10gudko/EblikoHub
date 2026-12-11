import type { ReactNode } from "react";
import { cn } from "~/shared/lib";

/**
 * `default` - roomy sidebar/popover filters.
 * `compact` - dense filters (room details sidebar).
 */
export type FilterVariant = "default" | "compact";

const labelStyles: Record<FilterVariant, string> = {
    default: "text-sm font-bold text-foreground uppercase px-1",
    compact: "text-[13px] font-bold text-muted-foreground uppercase",
};

interface FilterSectionProps {
    label?: string;
    action?: ReactNode;
    variant?: FilterVariant;
    className?: string;
    children: ReactNode;
}

export const FilterSection = ({
    label,
    action,
    variant = "default",
    className,
    children,
}: FilterSectionProps) => {
    return (
        <div className={cn("flex flex-col gap-2", className)}>
            {(label || action) && (
                <div className="flex items-center justify-between">
                    {label ? <label className={labelStyles[variant]}>{label}</label> : <span />}
                    {action}
                </div>
            )}
            {children}
        </div>
    );
};
