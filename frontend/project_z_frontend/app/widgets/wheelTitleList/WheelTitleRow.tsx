
import CloseIcon from "@mui/icons-material/Close";
import { cn } from "~/shared/lib";
import { Button } from "~/shared/ui/Button";
import { overallRating } from "~/features/wheelFilter";
import type { TitleShort } from "~/entities/titleRecord";
import type { WheelConfigTitle } from "~/entities/wheel-preset";

const MIN_WHEEL_MULTIPLIER = 1;
const MAX_WHEEL_MULTIPLIER = 5;

const cycleWheelMultiplier = (value: number) =>
  value >= MAX_WHEEL_MULTIPLIER ? MIN_WHEEL_MULTIPLIER : value + 1;


interface WheelTitleRowProps {
  wheelTitle: WheelConfigTitle<TitleShort>;
  eliminated: Set<number>;
  spinning: boolean;
  onCycleMultiplier: (titleId: number, multiplier: number) => void;
  onRestore: (titleId: number) => void;
  onRemove: (titleId: number) => void;
}

export const WheelTitleRow = ({ wheelTitle, eliminated, spinning, onCycleMultiplier, onRestore, onRemove }: WheelTitleRowProps) => {
  const { title, multiplier, createdAt } = wheelTitle
  const inactive = eliminated.has(title.titleId);
  const rating = overallRating(title.rating);

  const handleClick = () => {
    if (inactive) {
      onRestore(title.titleId);
      return;
    }

    onCycleMultiplier(
      title.titleId,
      cycleWheelMultiplier(multiplier ?? 1),
    )

  }

  return (
    <div
      key={title.titleId}
      className={cn(
        "flex items-center gap-2 rounded-xl border border-border bg-background/60 p-2",
        inactive && "opacity-45 grayscale hover:opacity-60 duration-75 transition-opacity",
      )}
    >
      <button
        type="button"
        disabled={spinning}
        onClick={handleClick}
        className="flex flex-1 items-center gap-2 min-w-0 text-left disabled:cursor-not-allowed"
      >
        {title.imageUrl ? (
          <img
            src={title.imageUrl}
            alt=""
            className="h-12 w-9 rounded-md object-cover shrink-0 bg-background-muted"
          />
        ) : (
          <div className="h-12 w-9 rounded-md shrink-0 bg-background-muted" />
        )}
        <span className="flex-1 min-w-0">
          <span className="block truncate text-sm font-semibold text-foreground">
            {title.titleName}
          </span>
          <span className="text-xs font-bold text-primary">
            {rating === null ? "—" : rating.toFixed(1)}
          </span>
        </span>
        <span
          className={cn(
            "shrink-0 rounded-md px-1.5 py-0.5 text-xs font-black",
            multiplier > 1
              ? "bg-primary text-background"
              : "bg-background-muted text-foreground-muted",
          )}
        >
          {multiplier ?? 1}x
        </span>
      </button>
      <Button
        type="button"
        variant="altCancel"
        className="h-8 w-8 p-0 shrink-0"
        disabled={spinning || inactive}
        aria-label={`Remove ${title.titleName}`}
        onClick={() => onRemove(title.titleId)}
      >
        <CloseIcon sx={{ fontSize: 16 }} />
      </Button>
    </div>
  );
}
