import { useMemo } from "react";
import { useMatch, useNavigate } from "react-router";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import PushPinIcon from "@mui/icons-material/PushPin";
import {
  titleTypeOptions,
  TitleTypeOptionsColors,
  useTitleById,
  type TitleRecord,
} from "~/entities/titleRecord";
import { formatDate } from "~/shared/helpers";
import { useChangesHighlight } from "~/shared/hooks";
import { Button } from "~/shared/ui/Button";
import { EntityView } from "~/shared/ui/EntityView/EntityView";
import type {
  EntityViewChanged,
  EntityViewValues,
} from "~/shared/ui/EntityView/EntityViewContext";
import { TitleFavoriteCharacter } from "~/features/manageTitleCharacter";

interface ViewTitleScreenProps {
  titleId: number | null;
  onClose: () => void;
  onEditClick?: () => void;
  isOwn?: boolean;
}

const toViewValues = (t: TitleRecord): EntityViewValues => ({
  name: t.titleName,
  imageUrl: t.imageUrl,
  status: t.status,
  type: t.titleType,
  rating: t.rating?.overall,
  avgRating: t.avgRating,
  description: t.description,
});

const useViewTitleChangesHighlight = (
  title?: TitleRecord | null,
  duration = 2000
): EntityViewChanged => {
  const titleName = title?.titleName;
  const status = title?.status;
  const rating = title?.rating?.overall;
  const type = title?.titleType;
  const description = title?.description;
  const hasTitle = !!title;

  const watchedData = useMemo(
    () => (hasTitle ? { titleName, status, rating, type, description } : undefined),
    [hasTitle, titleName, status, rating, type, description]
  );

  const changedFields = useChangesHighlight(
    watchedData,
    ["titleName", "status", "rating", "type", "description"],
    duration
  );

  return {
    name: changedFields.titleName,
    status: changedFields.status,
    rating: changedFields.rating,
    type: changedFields.type,
    description: changedFields.description,
  };
};

export const ViewTitleScreen = ({ titleId, onClose, onEditClick, isOwn }: ViewTitleScreenProps) => {
  const { data: title } = useTitleById(titleId ?? undefined);
  const changed = useViewTitleChangesHighlight(title, 2000);
  const navigate = useNavigate();
  const isOnExternalTitlePage = Boolean(useMatch("/anime/:id/*"));

  if (!title) {
    return (
      <EntityView.NotFound
        title="Title not found"
        message="Could not load the details for this title."
        onClose={onClose}
      />
    );
  }

  return (
    <EntityView values={toViewValues(title)} changed={changed}>
      <EntityView.Body>
        <EntityView.Header>
          <EntityView.Name label="Title Name" />
          <EntityView.Row>
            <EntityView.Type options={titleTypeOptions} colors={TitleTypeOptionsColors} />
            <EntityView.Status />
          </EntityView.Row>
          <div className="flex flex-col items-center gap-4 sm:grid sm:grid-cols-2 sm:items-end">
            <EntityView.Rating />
            {title.apiTitleId && !isOnExternalTitlePage && (
              <Button
                variant="accept"
                className="h-10 px-4 gap-2 whitespace-nowrap sm:justify-self-start"
                onClick={() => navigate(`/anime/${title.apiTitleId}`)}
              >
                <OpenInNewIcon sx={{ fontSize: 16 }} />
                Go to external title
              </Button>
            )}
          </div>
        </EntityView.Header>

        <EntityView.Description />

        <TitleFavoriteCharacter character={title.character} />

        <div className="text-[11px] text-muted-foreground/60 font-medium px-1 flex justify-between items-center pt-2">
          {title.createdAt && (
            <span className="flex items-center gap-1">
              <CalendarMonthIcon sx={{ fontSize: 14 }} />
              Added: {formatDate(title.createdAt)}
            </span>
          )}
          {title.pinned && (
            <span className="text-primary font-bold flex items-center gap-0.5">
              <PushPinIcon sx={{ fontSize: 14, transform: "rotate(45deg)" }} />
              Pinned Title
            </span>
          )}
        </div>
      </EntityView.Body>

      <EntityView.Actions onClose={onClose} onEdit={onEditClick} isOwn={isOwn} />
    </EntityView>
  );
};