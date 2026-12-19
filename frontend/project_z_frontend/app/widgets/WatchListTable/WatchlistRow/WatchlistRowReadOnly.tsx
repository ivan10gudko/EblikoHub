import React from 'react';
import { useNavigate } from "react-router";
import { ReadOnlyStatusBadge, TitleActionsMenu, TitleTypeThemes, type TitleRecord } from "~/entities/titleRecord";
import { CompactRate } from "~/shared/ui/CompactRate";
import { useTitleFilterStore, type TitleSortType } from "~/features/titleFilter/store/titleFilter.store";
import { useTitleChangesHighlight } from './hooks/useTitleChangesHighlight';
import { ChangeHighlight } from '~/shared/ui/ChangeHighlight';
import { TitleHoverPreview } from '~/shared/ui/HoverPreviewImage';
import { cn } from '~/shared/lib';

interface WatchlistRowReadOnlyProps {
  title: TitleRecord;
  index: number;
  showNumber: boolean;
  onRowClick: (title: TitleRecord) => void;
 leading?: React.ReactNode;
  interactive?: boolean;
  className?: string;
}

export const WatchlistRowReadOnly = ({ title, index, showNumber, onRowClick, leading, interactive = true, className }: WatchlistRowReadOnlyProps) => {
  const navigate = useNavigate();

  const changedFields = useTitleChangesHighlight(title, 1000);

  const handleImageClick = (e: React.MouseEvent) => {
    if (!interactive) return;
    e.stopPropagation();
    if (title.apiTitleId) navigate(`/anime/${title.apiTitleId}`);
  };

  const themeClasses = title.titleType ? TitleTypeThemes[title.titleType] : "";
  const sortBy = useTitleFilterStore((state) => state.sortBy);
  const isAvgView = sortBy === "avgRating" as TitleSortType;

  return (
    <div
      onClick={() => onRowClick(title)}
      className={cn(
        "flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-4 bg-card p-2 rounded-xl border transition-all duration-300 w-full min-w-0 cursor-pointer hover:border-border/80",
        themeClasses,
        title.pinned && "border-primary/30",
        className,
      )}
    >
      <div className="flex items-center flex-1 gap-3 min-w-0 max-w-full">
        {leading}

        {showNumber && !title.pinned && (
          <div className="flex items-center justify-center h-10 w-6 pl-1 select-none flex-shrink-0">
            <span translate="no" className="text-gray-400 font-bold text-sm sm:text-base">
              {index + 1}
            </span>
          </div>
        )}

        {showNumber && title.pinned && <div className="w-6 pl-1 flex-shrink-0" />}

        <div className="relative h-10 w-16 ml-1 flex-shrink-0 cursor-pointer">
          <TitleHoverPreview
            imageUrl={title.imageUrl ?? undefined}
            titleName={title.titleName || "Title poster"}
            onClick={handleImageClick}
            className="h-full w-full rounded-lg shadow-inner bg-muted/20 flex-shrink-0"
          />
        </div>

        <ChangeHighlight isChanged={changedFields.titleName} className="grid flex-1 min-w-0 px-1">
          <span className="block truncate font-bold text-foreground text-xs sm:text-lg leading-tight w-full">
            {title.titleName}
          </span>
        </ChangeHighlight>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-3 sm:w-auto mt-2 sm:mt-0 flex-shrink-0" onClick={interactive ? (e) => e.stopPropagation() : undefined}>
        <ChangeHighlight isChanged={changedFields.status}>
          <ReadOnlyStatusBadge status={title.status} />
        </ChangeHighlight>

        <ChangeHighlight isChanged={changedFields.rating} className="pointer-events-none opacity-90 flex-shrink-0 p-0.5">
          <CompactRate
            currentRating={title.rating?.overall}
            avgRating={title.avgRating}
            isAvgView={isAvgView}
          />
        </ChangeHighlight>

        {interactive && (
          <div className="flex-shrink-0 ml-1 border-l border-border pl-2">
            <TitleActionsMenu titleId={title.titleId} isOwn={false} />
          </div>
        )}
      </div>
    </div>
  );
};