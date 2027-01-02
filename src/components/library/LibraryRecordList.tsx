import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import SnackBar from "../ui/SnackBar";
import ActionButton from "../ui/ActionButton";
import useLibraryBookmarks from "../../hooks/useLibraryBookmarks";
import RecordCard from "../record/cards/RecordCard";
import PageNavigation from "../ui/PageNavigation";
import iconEdit from "../../assets/icons/IconEdit.svg";
import type { LibraryRecord } from "../../mocks/library";
import "./LibraryRecordList.css";

type LibraryRecordListProps = {
  records: LibraryRecord[];
  type: "personal" | "shared";
  query: string;
  isPersonalEmpty: boolean;
  isLoading?: boolean;
  onPageChange?: () => void;
};

const PAGE_SIZE = 8;
const CARD_CLASS = "min-w-0! max-w-none!";

const GRID_CLASS =
  "grid w-full grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-x-moaft-gap-s gap-y-moaft-gap-l";

// 동기 mock을 쓰는 동안 개발 서버에서만 로딩을 미리 볼 수 있다.
const previewDelay = import.meta.env.DEV
  ? Number(import.meta.env.VITE_LIBRARY_MOCK_DELAY_MS)
  : 0;

function LibrarySkeleton() {
  return (
    <div className={GRID_CLASS} aria-hidden="true">
      {Array.from({ length: PAGE_SIZE }, (_, index) => (
        <div className="library-skeleton" key={index}>
          <RecordCard type="loading" className={CARD_CLASS} />
        </div>
      ))}
    </div>
  );
}

export default function LibraryRecordList({
  records: sourceRecords,
  type,
  query,
  isPersonalEmpty,
  isLoading,
  onPageChange,
}: LibraryRecordListProps) {
  const [currentPage, setCurrentPage] = useState(1);

  const { removedIds, removeBookmark, undo } =
    useLibraryBookmarks();

  // 정렬된 원본에서 해제한 항목만 제외한다.
  // 복원 시에도 현재 필터와 순서를 따른다.
  const records =
    type === "shared"
      ? sourceRecords.filter((record) => !removedIds.has(record.id))
      : sourceRecords;

  const totalPages = Math.ceil(records.length / PAGE_SIZE);

  const activePage = Math.min(
    currentPage,
    Math.max(totalPages, 1),
  );

  const startIndex = (activePage - 1) * PAGE_SIZE;

  const visibleRecords = records.slice(
    startIndex,
    startIndex + PAGE_SIZE,
  );

  const keyword = query.trim();

  // 실제 요청 상태를 전달하면 개발용 지연을 사용하지 않는다.
  const previewEnabled =
    isLoading === undefined &&
    Number.isFinite(previewDelay) &&
    previewDelay > 0;

  const [previewPending, setPreviewPending] =
    useState(previewEnabled);

  const loading = isLoading ?? previewPending;

  const animateResults =
    isLoading !== undefined || previewEnabled;

  // 로딩이 끝났고 작성한 기록 자체가 없는 경우
  const showPersonalEmpty =
    !loading &&
    type === "personal" &&
    isPersonalEmpty &&
    records.length === 0;

  useEffect(() => {
    if (!previewEnabled || !previewPending) return;

    const timer = window.setTimeout(
      () => setPreviewPending(false),
      previewDelay,
    );

    return () => window.clearTimeout(timer);
  }, [previewEnabled, previewPending, currentPage]);

  const handlePageChange = (page: number) => {
    if (page === activePage || page < 1 || page > totalPages) {
      return;
    }

    setCurrentPage(page);

    if (previewEnabled) {
      setPreviewPending(true);
    }

    onPageChange?.();
  };

  return (
    <section
      aria-label="기록 목록"
      className="flex w-full flex-col items-center gap-moaft-gap-xl"
    >
      {/* 로딩 및 결과 상태를 스크린 리더에 안내 */}
      <p
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {loading
          ? "기록을 불러오는 중"
          : showPersonalEmpty
            ? "작성한 기록이 없어요"
            : `결과 ${records.length}개`}
      </p>

      {showPersonalEmpty ? (
        /* 작성한 기록이 없는 상태 */
        <div className="flex min-h-[300px] w-full flex-col items-center justify-center gap-moaft-gap-m p-moaft-padding-xxl text-center">
          <div className="flex size-[42px] shrink-0 items-center justify-center rounded-moaft-full bg-surface-subtle">
            <span
              aria-hidden="true"
              className="size-5 bg-fg-primary-default"
              style={{
                mask: `url("${iconEdit}") center / contain no-repeat`,
              }}
            />
          </div>

          <div className="flex flex-col items-center gap-moaft-gap-s">
            <p className="typo-ko-label-1-medium text-fg-neutral-title">
              작성한 기록이 없어요
            </p>

            <p className="typo-ko-label-2-regular text-fg-neutral-description">
              모아프트와 함께 기록을 시작해 보세요
            </p>
          </div>

          <ActionButton
            label="기록 시작하기"
            variant="secondary"
            size="S"
            href="/home"
          />
        </div>
      ) : (
        <div
          aria-busy={loading}
          className="flex w-full flex-col gap-moaft-gap-xs"
        >
          {/* 로딩 중에도 결과 수 자리의 높이를 유지한다. */}
          <div className="flex min-h-[44px] items-center gap-moaft-gap-xs p-moaft-padding-m typo-ko-label-2-regular text-fg-neutral-caption">
            {!loading && (
              <>
                <span>결과</span>
                <span>
                  <span className="typo-eng-label-2-regular">
                    {records.length}
                  </span>
                  개
                </span>
              </>
            )}
          </div>

          {/* 기록 목록 */}
          {loading ? (
            <LibrarySkeleton />
          ) : records.length > 0 ? (
            <div className={GRID_CLASS}>
              {visibleRecords.map((record, index) => (
                <div
                  key={record.id}
                  className={
                    animateResults
                      ? "library-card-enter min-w-0"
                      : "min-w-0"
                  }
                  style={
                    animateResults
                      ? { animationDelay: `${index * 60}ms` }
                      : undefined
                  }
                >
                  <RecordCard
                    type={type}
                    title={
                      type === "shared" &&
                      record.unavailable === true
                        ? ""
                        : record.title
                    }
                    date={record.date}
                    authorId={record.authorId}
                    thumbnailSrc={record.thumbnailSrc}
                    statusLabel={record.statusLabel}
                    categoryLabel={record.outputType}
                    unavailable={
                      type === "shared" &&
                      record.unavailable === true
                    }
                    onBookmark={
                      type === "shared"
                        ? () => removeBookmark(record.id)
                        : undefined
                    }
                    className={CARD_CLASS}
                  />
                </div>
              ))}
            </div>
          ) : keyword ? (
            <div className="flex h-[400px] w-full items-center justify-center px-moaft-padding-m">
              <p className="max-w-full text-center typo-ko-label-1-medium text-fg-neutral-caption [overflow-wrap:anywhere]">
                ‘{keyword}’에 맞는 기록이 없어요
              </p>
            </div>
          ) : null}
        </div>
      )}

      {/* 페이지네이션 */}
      {!loading && totalPages > 0 && (
        <PageNavigation
          currentPage={activePage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          className="py-moaft-padding-xs"
        />
      )}

      {/* 북마크 해제 및 되돌리기 */}
      {undo &&
        createPortal(
          <SnackBar
            message="북마크를 해제했어요"
            actionLabel="되돌리기"
            onAction={undo}
            className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2"
          />,
          document.body,
        )}
    </section>
  );
}