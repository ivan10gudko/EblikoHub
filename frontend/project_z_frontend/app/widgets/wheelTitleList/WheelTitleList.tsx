import type { WheelConfigTitle } from "~/entities/wheel-current";
import type { TitleShort } from "~/entities/titleRecord";
import { Button } from "~/shared/ui/Button";
import RefreshIcon from '@mui/icons-material/Refresh';
import { filterWheelTitles, overallRating, useWheelFilterStore } from "~/features/wheelFilter";
import { WheelTitleRow } from "./WheelTitleRow";
import { notify } from "~/shared/lib";


interface WheelTitleListProps {
  titles: Array<WheelConfigTitle<TitleShort>>;
  eliminatedIds: number[];
  spinning: boolean;
  onCycleMultiplier: (titleId: number, multiplier: number) => void;
  onRestore: (titleId: number) => void;
  onRemove: (titleId: number) => void;
  onAdd: () => void;
  onRestart: () => void;
}

export const WheelTitleList = ({
  titles,
  eliminatedIds,
  spinning,
  onCycleMultiplier,
  onRestore,
  onRemove,
  onAdd,
  onRestart
}: WheelTitleListProps) => {
  const filters = useWheelFilterStore();
  const filtered = filterWheelTitles(titles, filters);
  const ordered = sortForPlay(filtered, eliminatedIds);
  const eliminated = new Set(eliminatedIds);

  const restore = () => notify.confirm(
    "Restart game?",
    onRestart,
    { confirmText: "Restart", cancelText: "Cancel" }
  );
  return (
    <div className="flex flex-col gap-3 min-h-0 lg:flex-1">
      <div className="flex items-center justify-between px-1">
        <div className="flex gap-1 items-center">
          <h2 className="text-sm font-bold uppercase tracking-wide text-foreground">Titles</h2>
          <Button variant="text-only" className="-translate-y-0.5" onClick={restore}>
            <RefreshIcon sx={{ fontSize: 18 }} />
          </Button>
        </div>
        <span className="text-xs font-semibold text-foreground-muted">{ordered.length}</span>
      </div>

      <div className="flex flex-col gap-2 overflow-y-auto min-h-0 flex-1 max-lg:max-h-[60vh] pr-1 custom-scrollbar">
        {ordered.length === 0 && (
          <p className="text-sm text-foreground-muted px-2 py-6 text-center">
            No titles match these filters.
          </p>
        )}
        {ordered.map((item) => <WheelTitleRow
          key={item.title.titleId}
          wheelTitle={item}
          eliminated={eliminated}
          spinning={spinning}
          onCycleMultiplier={onCycleMultiplier}
          onRestore={onRestore}
          onRemove={onRemove}
        />)}
      </div>

      <Button type="button" variant="accept" className="shrink-0" onClick={onAdd} disabled={spinning}>
        Add titles
      </Button>
    </div>
  );
};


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
