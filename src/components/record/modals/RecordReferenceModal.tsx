import { useEffect, useRef, useState } from "react";

import SheetHeader from "../../ui/SheetHeader";
import SearchBar from "../../ui/SearchBar";
import ActionButton from "../../ui/ActionButton";
import IconButton from "../../ui/IconButton";
import RecordCard from "../cards/RecordCard";

import iconForward from "../../../assets/icons/IconForward.svg";

export type ReferenceRecord = {
  id: string;
  title: string;
  date: string;
  thumbnailSrc?: string;
};

type RecordReferenceModalProps = {
  recentRecords: ReferenceRecord[];
  onConfirm: (selected: ReferenceRecord[]) => void;
  onClose: () => void;
};

export default function RecordReferenceModal({
  recentRecords,
  onConfirm,
  onClose,
}: RecordReferenceModalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const selectedScrollRef = useRef<HTMLDivElement>(null);
  const recentScrollRef = useRef<HTMLDivElement>(null);

  const filteredRecent = recentRecords.filter((r) =>
    r.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const selectedRecords = recentRecords.filter((r) =>
    selectedIds.includes(r.id),
  );

  const toggleSelect = (record: ReferenceRecord) => {
    setSelectedIds((ids) =>
      ids.includes(record.id)
        ? ids.filter((id) => id !== record.id)
        : [...ids, record.id],
    );
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const scrollRight = (ref: React.RefObject<HTMLDivElement | null>) => {
    ref.current?.scrollBy({ left: 352, behavior: "smooth" });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-fill-layer-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label="기존 기록 참조하기"
        className="flex h-[736px] w-[720px] flex-col overflow-hidden rounded-moaft-l bg-surface-light"
      >
        {/* 헤더 (non-scrollable) */}
        <div className="flex shrink-0 flex-col gap-moaft-gap-l px-moaft-padding-xl pt-moaft-padding-xl">
          <SheetHeader
            title="기존 기록 참조하기"
            description="이전에 기록한 작업물을 맥락으로 연결할 수 있어요."
            onClose={onClose}
            className="max-w-none"
          />
          <SearchBar
            value={searchQuery}
            placeholder="작업 제목, 태그, 도구"
            onChange={setSearchQuery}
            className="w-full"
          />
        </div>

        {/* 스크롤 영역 — block 요소로 overflow-y-auto 적용 */}
        <div
          ref={scrollAreaRef}
          className="min-h-0 flex-1 overflow-y-auto px-moaft-padding-xl py-moaft-gap-l"
          onWheel={(e) => {
            e.stopPropagation();
            scrollAreaRef.current?.scrollBy({ top: e.deltaY });
          }}
        >
          <div className="flex flex-col gap-6">

            {/* 선택된 항목 */}
            <div className="flex flex-col gap-moaft-gap-s">
              <div className="flex items-center gap-moaft-gap-xs">
                <h3 className="typo-ko-headline-semibold text-fg-neutral-title">
                  선택된 항목
                </h3>
                <span className="typo-ko-headline-semibold text-fg-neutral-title">
                  {selectedIds.length}
                </span>
              </div>

              {selectedRecords.length === 0 ? (
                <div className="flex h-40 w-full items-center justify-center">
                  <p className="typo-ko-body-regular text-center text-fg-neutral-tertiary">
                    선택한 참조 기록이 없어요.
                  </p>
                </div>
              ) : (
                <div className="relative">
                  <div
                    ref={selectedScrollRef}
                    className="flex gap-moaft-gap-xs overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  >
                    {selectedRecords.map((record) => (
                      <RecordCard
                        key={record.id}
                        title={record.title}
                        date={record.date}
                        thumbnailSrc={record.thumbnailSrc}
                        onClick={() => toggleSelect(record)}
                        selection={{ selected: true, onToggle: () => toggleSelect(record) }}
                      />
                    ))}
                  </div>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-0 w-20 bg-linear-to-l from-white to-transparent"
                  />
                  <div className="absolute right-0 top-1/2 z-10 -translate-y-1/2">
                    <IconButton
                      icon={<img src={iconForward} alt="" aria-hidden="true" />}
                      ariaLabel="오른쪽으로 스크롤"
                      variant="fill"
                      size="S"
                      onClick={() => scrollRight(selectedScrollRef)}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 최근 항목 */}
            <div className="flex flex-col gap-moaft-gap-s">
              <h3 className="typo-ko-headline-semibold text-fg-neutral-title">
                최근 항목
              </h3>

              {filteredRecent.length === 0 ? (
                <div className="flex h-40 w-full items-center justify-center">
                  <p className="typo-ko-body-regular text-center text-fg-neutral-tertiary">
                    {recentRecords.length === 0
                      ? "참조할 기록이 없어요."
                      : "검색 결과가 없어요."}
                  </p>
                </div>
              ) : (
                <div className="relative">
                  <div
                    ref={recentScrollRef}
                    className="flex gap-moaft-gap-xs overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  >
                    {filteredRecent.map((record) => (
                      <RecordCard
                        key={record.id}
                        title={record.title}
                        date={record.date}
                        thumbnailSrc={record.thumbnailSrc}
                        onClick={() => toggleSelect(record)}
                        selection={{ selected: selectedIds.includes(record.id), onToggle: () => toggleSelect(record) }}
                      />
                    ))}
                  </div>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-0 w-20 bg-linear-to-l from-white to-transparent"
                  />
                </div>
              )}
            </div>

          </div>
        </div>

        {/* 버튼 (non-scrollable) */}
        <div className="flex shrink-0 justify-end px-moaft-padding-xl pb-moaft-padding-xl pt-moaft-padding-m">
          <ActionButton
            label="연결하기"
            variant="primary"
            disabled={selectedIds.length === 0}
            onClick={() => onConfirm(selectedRecords)}
          />
        </div>
      </section>
    </div>
  );
}
