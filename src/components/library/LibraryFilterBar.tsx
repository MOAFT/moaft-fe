import { useEffect, useRef, useState } from "react";
import FilterChip from "../ui/FilterChip";
import IconButton from "../ui/IconButton";
import SearchBar from "../ui/SearchBar";
import SelectMenu from "../ui/SelectMenu";
import SelectOption from "../ui/SelectOption";
import iconFilter from "../../assets/icons/IconFilter.svg";
import type { LibraryOutputType } from "../../mocks/library";

export type LibraryOutputFilter = "전체" | LibraryOutputType;

export type LibrarySort =
  | "latest"
  | "bookmarked"
  | "popular"
  | "views"
  | "bookmarks";

type SortOption = {
  value: LibrarySort;
  label: string;
};

type LibraryFilterBarProps = {
  isBookmarked: boolean;
  outputType: LibraryOutputFilter;
  selectedCategories: string[];
  query: string;
  sort: LibrarySort;
  onOutputTypeChange: (type: LibraryOutputFilter) => void;
  onCategoryChange: (category: string) => void;
  onQueryChange: (query: string) => void;
  onSortChange: (sort: LibrarySort) => void;
};

const OUTPUT_TYPES: LibraryOutputFilter[] = [
  "전체",
  "이미지",
  "영상",
  "텍스트",
  "링크",
  "파일",
];

const CATEGORIES: Record<LibraryOutputType, string[]> = {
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
  링크: ["웹사이트", "서비스", "문서", "기타"],
  파일: [
    "문서",
    "프레젠테이션",
    "스프레드시트",
    "디자인 원본",
    "압축 파일",
    "기타",
  ],
};

const COMMON_SORT_OPTIONS: SortOption[] = [
  { value: "popular", label: "인기순" },
  { value: "views", label: "조회순" },
  { value: "bookmarks", label: "저장 많은순" },
];

const MY_SORT_OPTIONS: SortOption[] = [
  { value: "latest", label: "최신순" },
  ...COMMON_SORT_OPTIONS,
];

const BOOKMARKED_SORT_OPTIONS: SortOption[] = [
  { value: "bookmarked", label: "최근 북마크" },
  { value: "latest", label: "최신 업로드" },
  ...COMMON_SORT_OPTIONS,
];

export default function LibraryFilterBar({
  isBookmarked,
  outputType,
  selectedCategories,
  query,
  sort,
  onOutputTypeChange,
  onCategoryChange,
  onQueryChange,
  onSortChange,
}: LibraryFilterBarProps) {
  const [isSortOpen, setIsSortOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);

  const sortOptions = isBookmarked
    ? BOOKMARKED_SORT_OPTIONS
    : MY_SORT_OPTIONS;

  const categories =
    outputType === "전체" ? [] : CATEGORIES[outputType];

  const currentSortLabel = sortOptions.find(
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

  const handleSortSelect = (value: LibrarySort) => {
    onSortChange(value);
    setIsSortOpen(false);
    sortRef.current?.querySelector("button")?.focus();
  };

  return (
    <section
      aria-label="기록 필터"
      className="flex w-full flex-col gap-moaft-gap-s"
    >
      <div
        className="
          flex w-full flex-wrap items-center justify-between
          gap-x-moaft-gap-l gap-y-moaft-gap-s
          rounded-moaft-full bg-surface-subtle
          px-moaft-padding-m py-moaft-padding-s
          max-[960px]:rounded-moaft-l
        "
      >
        {/* 정렬 및 결과물 유형 필터 */}
        <div className="flex flex-wrap items-center gap-moaft-gap-s">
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
              <div className="absolute left-0 top-full z-20 mt-6">
                <SelectMenu className="w-[180px]!">
                  {sortOptions.map((option) => (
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

        {/* 검색 */}
        <div className="flex min-w-[min(100%,300px)] flex-1 justify-end">
          <SearchBar
            value={query}
            placeholder="제목, 설명, 도구, 태그"
            onChange={onQueryChange}
            className="w-full! max-w-[560px] min-w-0 rounded-moaft-full!"
          />
        </div>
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
