import RecordCard from "../record/cards/RecordCard";
import HomeRecordCarousel from "./HomeRecordCarousel";

import { MOCK_BOOKMARKED_RECORDS } from "../../mocks/library";

// [API 연결] 최근 북마크 기록 조회 응답으로 대체
const RECENT_BOOKMARKS = [...MOCK_BOOKMARKED_RECORDS].sort(
  (a, b) => b.bookmarkedAt.localeCompare(a.bookmarkedAt),
);

export default function HomeRecentBookmarks() {
  // 북마크한 기록이 없는 경우 영역 숨김
  if (RECENT_BOOKMARKS.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="최근 북마크"
      className="flex min-w-0 w-full flex-col gap-moaft-gap-m"
    >
      <h2
        className="
          px-moaft-padding-xs
          typo-ko-heading-2-semibold
          text-fg-neutral-title
        "
      >
        최근 북마크
      </h2>

      <HomeRecordCarousel label="최근 북마크">
        {RECENT_BOOKMARKS.map((record) => (
          <RecordCard
            key={record.id}
            type="shared"
            title={record.title}
            date={record.date}
            authorId={record.authorId}
            thumbnailSrc={record.thumbnailSrc}
            statusLabel={record.statusLabel}
            categoryLabel={record.outputType}
            bookmarked
            unavailable={record.unavailable}
            className="min-w-0! max-w-none!"
          />
        ))}
      </HomeRecordCarousel>
    </section>
  );
}