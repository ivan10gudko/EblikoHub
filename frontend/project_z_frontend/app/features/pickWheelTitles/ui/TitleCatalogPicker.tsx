import { useState } from "react";
import { toTitleShort, type TitleRecord, type TitleShort } from "~/entities/titleRecord";
import { useInfinityTitles } from "~/entities/titleRecord/hooks/useInfinityTitles";
import { useWheelFilterStore } from "~/features/wheelFilter";
import { cn } from "~/shared/lib";
import { Button } from "~/shared/ui/Button";
import { Checkbox } from "~/shared/ui/CheckBox";
import { InfiniteScrollLoader } from "~/shared/ui/infinityScroll";
import { WatchlistRowReadOnly } from "~/widgets/WatchListTable/WatchlistRow/WatchlistRowReadOnly";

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
                {visible.map((title, index) => {
                    const locked = lockedIds.has(title.titleId);
                    const checked = locked || selected.has(title.titleId);

                    return (
                        <WatchlistRowReadOnly
                            key={title.titleId}
                            title={title}
                            index={index}
                            showNumber={false}
                            interactive={false}
                            onRowClick={toggle}
                            className={cn(
                                "shrink-0",
                                checked && "border-primary bg-primary/10 hover:border-primary",
                                locked && "cursor-default opacity-60",
                            )}
                            leading={
                                <div className="shrink-0 pl-1" onClick={(event) => event.stopPropagation()}>
                                    <Checkbox
                                        checked={checked}
                                        onChange={() => toggle(title)}
                                        disabled={locked}
                                        aria-label={`Select ${title.titleName}`}
                                    />
                                </div>
                            }
                        />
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
