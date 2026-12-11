import { useState } from "react";
import { toTitleShort, type TitleRecord, type TitleShort } from "~/entities/titleRecord";
import { useInfinityTitles } from "~/entities/titleRecord/hooks/useInfinityTitles";
import { useWheelFilterStore, overallRating } from "~/features/wheelFilter";
import { cn } from "~/shared/lib";
import { Button } from "~/shared/ui/Button";
import { Checkbox } from "~/shared/ui/CheckBox";
import { InfiniteScrollLoader } from "~/shared/ui/infinityScroll";

interface TitleCatalogPickerProps {
    userId: string | null;
    selected: Map<number, TitleShort>;
    onChange: (next: Map<number, TitleShort>) => void;
    lockedIds?: Set<number>;
    className?: string;
    listClassName?: string;
}

export const TitleCatalogPicker = ({
    userId,
    selected,
    onChange,
    lockedIds = new Set(),
    className,
    listClassName = "max-h-[60vh]",
}: TitleCatalogPickerProps) => {
    const { search, sortBy, order, status, types } = useWheelFilterStore();
    const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } = useInfinityTitles(
        userId,
        { search, sortBy, order, status, types },
    );
    const [selectingAll, setSelectingAll] = useState(false);
    const visible = data?.pages.flatMap((page) => page.content) ?? [];
    const allVisibleSelected =
        visible.length > 0 &&
        visible.every((title) => selected.has(title.titleId) || lockedIds.has(title.titleId));

    const toggle = (title: TitleRecord) => {
        if (lockedIds.has(title.titleId)) return;
        const next = new Map(selected);
        if (next.has(title.titleId)) next.delete(title.titleId);
        else next.set(title.titleId, toTitleShort(title));
        onChange(next);
    };

    const selectAllForFilter = async () => {
        setSelectingAll(true);
        try {
            let snapshot = data;
            let more = Boolean(hasNextPage);
            let guard = 0;
            while (more && guard < 100) {
                const result = await fetchNextPage();
                snapshot = result.data;
                more = Boolean(result.hasNextPage);
                guard += 1;
            }

            const next = new Map(selected);
            for (const page of snapshot?.pages ?? []) {
                for (const title of page.content) {
                    if (!lockedIds.has(title.titleId)) next.set(title.titleId, toTitleShort(title));
                }
            }
            onChange(next);
        } finally {
            setSelectingAll(false);
        }
    };

    const clearVisible = () => {
        const next = new Map(selected);
        for (const title of visible) {
            if (!lockedIds.has(title.titleId)) next.delete(title.titleId);
        }
        onChange(next);
    };

    return (
        <div className={cn("flex flex-col gap-3 min-w-0 flex-1", className)}>
            <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-foreground">
                    Selected {selected.size}
                    {lockedIds.size > 0 ? ` · ${lockedIds.size} already on the wheel` : ""}
                </p>
                <Button
                    type="button"
                    variant="accept"
                    disabled={selectingAll || visible.length === 0}
                    onClick={() => {
                        if (allVisibleSelected) clearVisible();
                        else void selectAllForFilter();
                    }}
                >
                    {selectingAll ? "Selecting..." : allVisibleSelected ? "Clear visible" : "Select all"}
                </Button>
            </div>

            <div className={cn("flex flex-col gap-2 overflow-y-auto pr-1 custom-scrollbar", listClassName)}>
                {isLoading && <p className="text-sm text-foreground-muted px-2">Loading titles...</p>}
                {!isLoading && visible.length === 0 && (
                    <p className="text-sm text-foreground-muted px-2 py-8 text-center">
                        No titles match these filters.
                    </p>
                )}
                {visible.map((title) => {
                    const locked = lockedIds.has(title.titleId);
                    const checked = locked || selected.has(title.titleId);
                    const rating = overallRating(title.rating);

                    return (
                        <div
                            key={title.titleId}
                            role="button"
                            tabIndex={locked ? -1 : 0}
                            onClick={() => toggle(title)}
                            onKeyDown={(event) => {
                                if (locked) return;
                                if (event.key === "Enter" || event.key === " ") {
                                    event.preventDefault();
                                    toggle(title);
                                }
                            }}
                            className={cn(
                                "flex items-center gap-3 rounded-xl border p-2 text-left transition-colors",
                                checked
                                    ? "border-primary bg-primary/10"
                                    : "border-border bg-card/60 hover:border-primary/40",
                                locked && "opacity-60",
                            )}
                        >
                            <div className="pointer-events-none">
                                <Checkbox checked={checked} onChange={() => undefined} disabled={locked} />
                            </div>
                            {title.imageUrl ? (
                                <img src={title.imageUrl} alt="" className="h-12 w-9 rounded-md object-cover" />
                            ) : (
                                <div className="h-12 w-9 rounded-md bg-background-muted" />
                            )}
                            <span className="flex-1 min-w-0 truncate text-sm font-semibold">{title.titleName}</span>
                            <span className="text-xs font-bold text-primary shrink-0">
                                {rating === null ? "—" : rating.toFixed(1)}
                            </span>
                        </div>
                    );
                })}
                <InfiniteScrollLoader
                    hasNextPage={hasNextPage}
                    isFetchingNextPage={isFetchingNextPage}
                    fetchNextPage={() => {
                        void fetchNextPage();
                    }}
                />
            </div>
        </div>
    );
};
