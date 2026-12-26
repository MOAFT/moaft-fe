import { useEffect, useRef, useState } from "react";

import FilterChip from "../ui/FilterChip";
import IconButton from "../ui/IconButton";
import SelectMenu from "../ui/SelectMenu";
import SelectOption from "../ui/SelectOption";

import iconFilter from "../../assets/icons/IconFilter.svg";

export type ExploreOutputType =
  | "이미지"
  | "영상"
  | "텍스트"
  | "링크"
  | "파일";

export type ExploreOutputFilter = "전체" | ExploreOutputType;

export type ExploreSort = "latest" | "popular" | "bookmarks";

type ExploreFilterBarProps = {
  outputType: ExploreOutputFilter;
  selectedCategories: string[];
  sort: ExploreSort;
  onOutputTypeChange: (type: ExploreOutputFilter) => void;
  onCategoryChange: (category: string) => void;
  onSortChange: (sort: ExploreSort) => void;
};

const OUTPUT_TYPES: ExploreOutputFilter[] = [
  "전체",
  "이미지",
  "영상",
  "텍스트",
  "링크",
  "파일",
];

const CATEGORIES: Record<ExploreOutputType, string[]> = {
  이미지: [
    "일러스트",
    "3D 이미지",
    "사진·실사",
    "그래픽·포스터",
    "캐릭터",
    "UI·디자인",
    "기타",
  ],
  영상: [
    "숏폼·릴스",
    "애니메이션",
    "모션그래픽",
    "광고 영상",
    "튜토리얼 영상",
    "기타",
  ],
  텍스트: [
    "글쓰기",
    "개발·코딩",
    "교육·학습",
    "기획·아이디어",
    "업무·문서",
    "리서치·분석",
    "마케팅·카피",
    "기타",
  ],
  링크: [
    "웹사이트",
    "서비스",
    "문서",
    "기타",
  ],
  파일: [
    "문서",
    "프레젠테이션",
    "스프레드시트",
    "디자인 원본",
    "압축 파일",
    "기타",
  ],
};

const SORT_OPTIONS: { value: ExploreSort; label: string }[] = [
  { value: "latest", label: "최신순" },
  { value: "popular", label: "인기순" },
  { value: "bookmarks", label: "저장 많은 순" },
];

export default function ExploreFilterBar({
  outputType,
  selectedCategories,
  sort,
  onOutputTypeChange,
  onCategoryChange,
  onSortChange,
}: ExploreFilterBarProps) {
  const [isSortOpen, setIsSortOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);

  const categories =
    outputType === "전체" ? [] : CATEGORIES[outputType];

  const currentSortLabel = SORT_OPTIONS.find(
    (option) => option.value === sort,
  )?.label;

  useEffect(() => {
    if (!isSortOpen) return;

    const handleOutsideClick = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !sortRef.current?.contains(event.target)
      ) {
        setIsSortOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsSortOpen(false);
        sortRef.current?.querySelector("button")?.focus();
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isSortOpen]);

  const handleSortSelect = (value: ExploreSort) => {
    onSortChange(value);
    setIsSortOpen(false);
    sortRef.current?.querySelector("button")?.focus();
  };

  return (
    <section
      aria-label="탐색 기록 필터"
      className="flex w-full flex-col gap-moaft-gap-s"
    >
      {/* 정렬 및 결과물 유형 필터 */}
      <div
        className="
          flex w-full flex-wrap items-center gap-moaft-gap-s
          rounded-moaft-full bg-surface-subtle
          px-moaft-padding-m py-moaft-padding-s
          max-[760px]:rounded-moaft-l
        "
      >
        <div
          ref={sortRef}
          className="relative shrink-0"
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setIsSortOpen(false);
            }
          }}
        >
          <IconButton
            variant="fill"
            size="L"
            ariaLabel={`정렬: ${currentSortLabel ?? ""}`}
            onClick={() => setIsSortOpen((prev) => !prev)}
            icon={
              <span className="relative block size-6">
                <img
                  src={iconFilter}
                  alt=""
                  className="absolute left-[4.2px] top-[3.6px] h-[18px]! w-[15.6px]!"
                />
              </span>
            }
          />

          {isSortOpen && (
            <div className="absolute left-0 top-full z-20 mt-moaft-gap-s">
              <SelectMenu>
                {SORT_OPTIONS.map((option) => (
                  <SelectOption
                    key={option.value}
                    label={option.label}
                    state={
                      sort === option.value ? "selected" : "default"
                    }
                    onClick={() => handleSortSelect(option.value)}
                  />
                ))}
              </SelectMenu>
            </div>
          )}
        </div>

        {OUTPUT_TYPES.map((type) => (
          <FilterChip
            key={type}
            label={type}
            size="L"
            selected={outputType === type}
            onClick={() => onOutputTypeChange(type)}
          />
        ))}
      </div>

      {/* 세부 카테고리 필터 */}
      {categories.length > 0 && (
        <div className="flex flex-wrap items-center gap-moaft-gap-xs p-moaft-padding-m">
          {categories.map((category) => (
            <FilterChip
              key={category}
              label={category}
              size="S"
              selected={selectedCategories.includes(category)}
              onClick={() => onCategoryChange(category)}
            />
          ))}
        </div>
      )}
    </section>
  );
}