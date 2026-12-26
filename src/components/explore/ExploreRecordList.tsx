import { useState } from "react";

import RecordCard from "../record/cards/RecordCard";
import ActionButton from "../ui/ActionButton";

import searchIcon from "../../assets/icons/IconSearch.svg";
import warningIcon from "../../assets/icons/IconWarning.svg";

import type { ExploreRecord } from "../../mocks/explore";

import "./ExploreRecordList.css";

type ExploreRecordListProps = {
  records: ExploreRecord[];
  recommendedRecords: ExploreRecord[];
  query: string;
  status: "success" | "loading" | "error";
  animateResults?: boolean;
  onResetFilters: () => void;
  onRetry: () => void;
};

const GRID_CLASS =
  "grid w-full grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-moaft-gap-l";

const CARD_CLASS = "min-w-0! max-w-none!";

export default function ExploreRecordList({
  records,
  recommendedRecords,
  query,
  status,
  animateResults = false,
  onResetFilters,
  onRetry,
}: ExploreRecordListProps) {
  const [bookmarkedIds, setBookmarkedIds] =
    useState<ReadonlySet<string>>(() => new Set());

  const hasResults = records.length > 0;
  const trimmedQuery = query.trim();

  const isLoading = status === "loading";
  const isError = status === "error";

  const displayedRecords = hasResults
    ? records
    : recommendedRecords;

  // [API 연결] 북마크 저장·해제 API로 대체
  const handleBookmark = (id: string) => {
    setBookmarkedIds((prev) => {
      const next = new Set(prev);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });
  };

  return (
    <section
      aria-label="공개 기록 목록"
      aria-busy={isLoading}
      className="flex min-w-0 w-full flex-1 flex-col gap-moaft-gap-l"
    >
      {isLoading ? (
        <>
          <span className="sr-only" role="status">
            기록을 불러오는 중
          </span>

          <div className={GRID_CLASS}>
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="explore-skeleton">
                <RecordCard
                  type="loading"
                  className={CARD_CLASS}
                />
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          {(isError || !hasResults) && (
            <div
              className="
                flex w-full flex-col items-center
                gap-moaft-gap-m p-moaft-padding-xxl
                text-center
              "
            >
              <div className="flex size-[42px] items-center justify-center rounded-moaft-full bg-surface-subtle">
                <span
                  aria-hidden="true"
                  className={`size-6 ${
                    isError
                      ? "bg-fg-primary-strong"
                      : "bg-fg-primary-default"
                  }`}
                  style={{
                    mask: `url("${
                      isError ? warningIcon : searchIcon
                    }") center / contain no-repeat`,
                  }}
                />
              </div>

              <h2 className="break-all typo-ko-heading-2-semibold text-fg-neutral-title">
                {isError
                  ? "기록을 불러오지 못했어요"
                  : trimmedQuery
                    ? `‘${trimmedQuery}’에 맞는 기록이 없어요`
                    : "조건에 맞는 기록이 없어요"}
              </h2>

              <p className="typo-ko-body-regular text-fg-neutral-description">
                {isError
                  ? "네트워크 상태를 확인한 뒤 다시 시도해 주세요."
                  : "검색어를 바꾸거나 필터를 해제해 보세요."}
              </p>

              <ActionButton
                label={isError ? "다시 시도하기" : "필터 초기화"}
                variant="secondary"
                size="S"
                onClick={isError ? onRetry : onResetFilters}
              />
            </div>
          )}

          {!isError && (
            <div className="flex w-full flex-col gap-moaft-gap-m">
              {!hasResults && displayedRecords.length > 0 && (
                <h2 className="typo-ko-headline-semibold text-fg-neutral-title">
                  이런 기록은 어때요?
                </h2>
              )}

              <div className={GRID_CLASS}>
                {displayedRecords.map((record, index) => (
                  <div
                    key={record.id}
                    className={
                      animateResults
                        ? "explore-card-enter min-w-0"
                        : "min-w-0"
                    }
                    style={
                      animateResults
                        ? { animationDelay: `${index * 60}ms` }
                        : undefined
                    }
                  >
                    <RecordCard
                      type="shared"
                      title={record.title}
                      date={record.date}
                      authorId={record.authorId}
                      thumbnailSrc={record.thumbnailSrc}
                      statusLabel={record.statusLabel}
                      categoryLabel={record.outputType}
                      bookmarked={bookmarkedIds.has(record.id)}
                      onBookmark={() => handleBookmark(record.id)}
                      className={CARD_CLASS}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}