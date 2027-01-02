import { useCallback, useEffect, useRef, useState } from "react";

import IconButton from "../ui/IconButton";
import ThumbnailCard from "./cards/ThumbnailCard";
import type { VariationItem } from "../../types/recordCreation";
import { getVariationResultType } from "../../utils/variationDraft";

import iconInfo from "../../assets/icons/IconInfo.svg";
import iconForward from "../../assets/icons/IconForward.svg";
import aiResultPlaceholder from "../../assets/records/ai-result-placeholder.png";
import textPlaceholder from "../../assets/records/text_placeholder.png";
import linkPlaceholder from "../../assets/records/link_placeholder.png";
import filePlaceholder from "../../assets/records/file_placeholder.png";

const EMPTY_THUMBNAIL_SOURCES: ReadonlyMap<string, string> = new Map();

type VariationCompareListProps = {
  label: string; // 목록 제목 (결과01, 결과02)
  variations: VariationItem[];
  thumbnailSources: ReadonlyMap<string, string>;
  selectedId: string | null; // 선택한 베리에이션 id. 없으면 null
  onSelect: (id: string) => void;
};

// 가로로 넘겨 보는 베리에이션 썸네일 목록. 오른쪽에 더 있으면 흐림 처리와 넘김 버튼 표시
function VariationCompareList({
  label,
  variations,
  thumbnailSources,
  selectedId,
  onSelect,
}: VariationCompareListProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const element = scrollRef.current;
    if (!element) return;
    setCanScrollRight(
      element.scrollLeft + element.clientWidth < element.scrollWidth - 1,
    );
  }, []);

  useEffect(() => {
    updateScrollState();
    const element = scrollRef.current;
    if (!element) return;
    const observer = new ResizeObserver(updateScrollState);
    observer.observe(element);
    return () => observer.disconnect();
  }, [updateScrollState, variations.length]);

  return (
    <div className="flex flex-col gap-moaft-gap-s">
      <h4 className="typo-ko-label-1-medium text-fg-neutral-description">
        {label}
      </h4>

      <div className="relative">
        <div
          ref={scrollRef}
          onScroll={updateScrollState}
          onWheel={(event) => {
            event.currentTarget.scrollBy({ left: event.deltaY });
          }}
          className="flex gap-moaft-gap-xs overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {variations.map((variation) => (
            <ThumbnailCard
              key={variation.id}
              title={variation.title || "이름 없음"}
              description={variation.tools[0] ?? ""}
              thumbnailSrc={thumbnailSources.get(variation.id)}
              selected={selectedId === variation.id}
              onClick={() => onSelect(variation.id)}
            />
          ))}
        </div>

        {canScrollRight && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-linear-to-l from-surface-light from-20% to-transparent"
            />
            <div className="absolute right-0 top-1/2 -translate-y-1/2">
              <IconButton
                icon={<img src={iconForward} alt="" aria-hidden="true" />}
                ariaLabel={`${label} 다음 결과물 보기`}
                variant="fill"
                size="S"
                onClick={() =>
                  scrollRef.current?.scrollBy({ left: 184, behavior: "smooth" })
                }
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

type VariationComparePanelProps = {
  variations: VariationItem[];
  leftId: string | null; // 결과01에서 고른 베리에이션
  rightId: string | null; // 결과02에서 고른 베리에이션
  onLeftChange: (id: string) => void;
  onRightChange: (id: string) => void;
  onInfoClick?: () => void; // 비교하기 안내 버튼 클릭 시 실행
  className?: string;
};

// 생성 모음 기록에서 비교할 결과물 두 개를 고르는 영역 (설정 및 미리보기, 기록 상세에서 사용)
export default function VariationComparePanel({
  variations,
  leftId,
  rightId,
  onLeftChange,
  onRightChange,
  onInfoClick,
  className = "",
}: VariationComparePanelProps) {
  const [thumbnails, setThumbnails] = useState<{
    variations: VariationItem[];
    sources: ReadonlyMap<string, string>;
  }>();

  useEffect(() => {
    // 두 목록은 같은 URL을 사용하므로 비교 패널에서 함께 관리합니다.
    const fileUrls = new Map<File, string>();

    const getThumbnailSrc = (variation: VariationItem): string => {
      if (!variation.file) return variation.imageSrc || aiResultPlaceholder;
      const type = getVariationResultType(variation.file);
      if (type === "텍스트") return textPlaceholder;
      if (type === "결과물 링크") return linkPlaceholder;
      if (type !== "이미지") return filePlaceholder;
      const existing = fileUrls.get(variation.file);
      if (existing) return existing;
      const url = URL.createObjectURL(variation.file);
      fileUrls.set(variation.file, url);
      return url;
    };

    const sources = new Map(
      variations.map((variation) => [variation.id, getThumbnailSrc(variation)]),
    );
    // Object URLs are allocated in the effect so abandoned renders cannot leak them.
    // oxlint-disable-next-line react/set-state-in-effect
    setThumbnails({ variations, sources });

    return () => {
      fileUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [variations]);

  const thumbnailSources = thumbnails?.variations === variations
    ? thumbnails.sources
    : EMPTY_THUMBNAIL_SOURCES;

  return (
    <section className={`flex flex-col gap-moaft-gap-l ${className}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-moaft-gap-xs">
          <h3 className="typo-ko-heading-2-semibold text-fg-neutral-title">
            비교하기
          </h3>
          <IconButton
            icon={<img src={iconInfo} alt="" aria-hidden="true" />}
            ariaLabel="비교하기 안내"
            onClick={onInfoClick}
          />
        </div>
        <span className="typo-ko-label-2-regular text-fg-neutral-description">
          결과물 {variations.length}개
        </span>
      </div>

      <div className="flex flex-col gap-moaft-gap-m">
        <VariationCompareList
          label="결과01"
          variations={variations}
          thumbnailSources={thumbnailSources}
          selectedId={leftId}
          onSelect={onLeftChange}
        />
        <VariationCompareList
          label="결과02"
          variations={variations}
          thumbnailSources={thumbnailSources}
          selectedId={rightId}
          onSelect={onRightChange}
        />
      </div>
    </section>
  );
}
