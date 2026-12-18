import type { TitleRecord, TitleShort } from "./titleRecord";

export const isTitleRecord = (title: TitleRecord | TitleShort): title is TitleRecord =>
    "titleType" in title;

export const toTitleShort = (title: TitleRecord | TitleShort): TitleShort => {
    if (!isTitleRecord(title)) return title;

    return {
        titleId: title.titleId,
        apiTitleId: title.apiTitleId,
        titleName: title.titleName,
        rating: title.rating,
        status: title.status,
        type: title.titleType,
        imageUrl: title.imageUrl,
        createdAt: title.createdAt,
    };
};
