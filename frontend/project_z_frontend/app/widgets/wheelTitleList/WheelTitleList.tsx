import CloseIcon from "@mui/icons-material/Close";
import type { WheelConfigTitle } from "~/entities/wheel-current";
import type { TitleShort } from "~/entities/titleRecord";
import { Button } from "~/shared/ui/Button";
import { cn } from "~/shared/lib";
import { filterWheelTitles, overallRating, useWheelFilterStore } from "~/features/wheelFilter";

const MIN_WHEEL_MULTIPLIER = 1;
const MAX_WHEEL_MULTIPLIER = 5;

const cycleWheelMultiplier = (value: number) =>
    value >= MAX_WHEEL_MULTIPLIER ? MIN_WHEEL_MULTIPLIER : value + 1;

interface WheelTitleListProps {
    titles: Array<WheelConfigTitle<TitleShort>>;
    eliminatedIds: number[];
    spinning: boolean;
    onCycleMultiplier: (titleId: number, multiplier: number) => void;
    onRemove: (titleId: number) => void;
    onAdd: () => void;
}

const sortForPlay = (
    titles: Array<WheelConfigTitle<TitleShort>>,
    eliminatedIds: number[],
) => {
    const eliminated = new Set(eliminatedIds);
    const active: Array<WheelConfigTitle<TitleShort>> = [];
    const gone: Array<WheelConfigTitle<TitleShort>> = [];

    for (const title of titles) {
        if (eliminated.has(title.title.titleId)) gone.push(title);
        else active.push(title);
    }

    const goneOrder = new Map(eliminatedIds.map((id, index) => [id, index]));
    gone.sort(
        (left, right) =>
            (goneOrder.get(left.title.titleId) ?? 0) - (goneOrder.get(right.title.titleId) ?? 0),
    );

    return [...active, ...gone];
};

export const WheelTitleList = ({
    titles,
    eliminatedIds,
    spinning,
    onCycleMultiplier,
    onRemove,
    onAdd,
}: WheelTitleListProps) => {
    const filters = useWheelFilterStore();
    const filtered = filterWheelTitles(titles, filters);
    const ordered = sortForPlay(filtered, eliminatedIds);
    const eliminated = new Set(eliminatedIds);

    return (
        <div className="flex flex-col gap-3 min-h-0 lg:flex-1">
            <div className="flex items-center justify-between px-1">
                <h2 className="text-sm font-bold uppercase tracking-wide text-foreground">Titles</h2>
                <span className="text-xs font-semibold text-foreground-muted">{ordered.length}</span>
            </div>

            <div className="flex flex-col gap-2 overflow-y-auto min-h-0 flex-1 max-lg:max-h-[60vh] pr-1 custom-scrollbar">
                {ordered.length === 0 && (
                    <p className="text-sm text-foreground-muted px-2 py-6 text-center">
                        No titles match these filters.
                    </p>
                )}
                {ordered.map((item) => {
                    const inactive = eliminated.has(item.title.titleId);
                    const rating = overallRating(item.title.rating);

                    return (
                        <div
                            key={item.title.titleId}
                            className={cn(
                                "flex items-center gap-2 rounded-xl border border-border bg-background/60 p-2",
                                inactive && "opacity-45 grayscale",
                            )}
                        >
                            <button
                                type="button"
                                disabled={spinning || inactive}
                                onClick={() =>
                                    onCycleMultiplier(
                                        item.title.titleId,
                                        cycleWheelMultiplier(item.multiplier ?? 1),
                                    )
                                }
                                className="flex flex-1 items-center gap-2 min-w-0 text-left disabled:cursor-not-allowed"
                            >
                                {item.title.imageUrl ? (
                                    <img
                                        src={item.title.imageUrl}
                                        alt=""
                                        className="h-12 w-9 rounded-md object-cover shrink-0 bg-background-muted"
                                    />
                                ) : (
                                    <div className="h-12 w-9 rounded-md shrink-0 bg-background-muted" />
                                )}
                                <span className="flex-1 min-w-0">
                                    <span className="block truncate text-sm font-semibold text-foreground">
                                        {item.title.titleName}
                                    </span>
                                    <span className="text-xs font-bold text-primary">
                                        {rating === null ? "—" : rating.toFixed(1)}
                                    </span>
                                </span>
                                <span
                                    className={cn(
                                        "shrink-0 rounded-md px-1.5 py-0.5 text-xs font-black",
                                        item.multiplier > 1
                                            ? "bg-primary text-background"
                                            : "bg-background-muted text-foreground-muted",
                                    )}
                                >
                                    {item.multiplier ?? 1}x
                                </span>
                            </button>
                            <Button
                                type="button"
                                variant="altCancel"
                                className="h-8 w-8 p-0 shrink-0"
                                disabled={spinning}
                                aria-label={`Remove ${item.title.titleName}`}
                                onClick={() => onRemove(item.title.titleId)}
                            >
                                <CloseIcon sx={{ fontSize: 16 }} />
                            </Button>
                        </div>
                    );
                })}
            </div>

            <Button type="button" variant="accept" className="shrink-0" onClick={onAdd} disabled={spinning}>
                Add titles
            </Button>
        </div>
    );
};
