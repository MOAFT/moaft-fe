import { useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Sidebar from "../../components/layout/Sidebar";
import Header from "../../components/layout/Header";
import LNB from "../../components/layout/LNB";
import LNBItem from "../../components/layout/LNBItem";
import LibraryFilterBar, {
  type LibraryOutputFilter,
  type LibrarySort,
} from "../../components/library/LibraryFilterBar";
import LibraryRecordList from "../../components/library/LibraryRecordList";
import {
  MOCK_MY_RECORDS,
  MOCK_BOOKMARKED_RECORDS,
} from "../../mocks/library";
import masterSymbol from "../../assets/icons/MasterSymbol.svg";

// 개발 환경에서만 내 기록 빈 상태를 확인하기 위한 설정
const previewEmpty =
  import.meta.env.DEV &&
  import.meta.env.VITE_LIBRARY_MOCK_STATE === "empty";

type LibraryContentProps = {
  isBookmarked: boolean;
  onPageChange: () => void;
};

function LibraryContent({
  isBookmarked,
  onPageChange,
}: LibraryContentProps) {
  const [outputType, setOutputType] =
    useState<LibraryOutputFilter>("전체");

  const [selectedCategories, setSelectedCategories] =
    useState<string[]>([]);

  const [query, setQuery] = useState("");

  const [sort, setSort] = useState<LibrarySort>(
    isBookmarked ? "bookmarked" : "latest",
  );

  const records = isBookmarked
    ? MOCK_BOOKMARKED_RECORDS
    : previewEmpty
      ? []
      : MOCK_MY_RECORDS;

  // 검색 및 필터 적용 전 실제 내 기록의 빈 상태
  const isPersonalEmpty =
    !isBookmarked && records.length === 0;

  const handleOutputTypeChange = (type: LibraryOutputFilter) => {
    if (outputType === type) return;

    setOutputType(type);
    setSelectedCategories([]);
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((item) => item !== category)
        : [...prev, category],
    );
  };

  const normalizedQuery = query.trim().toLowerCase();

  // 결과물 유형, 카테고리 및 검색어 필터링
  const filteredRecords = records.filter((record) => {
    const matchesType =
      outputType === "전체" || record.outputType === outputType;

    const matchesCategory =
      selectedCategories.length === 0 ||
      selectedCategories.includes(record.category);

    const searchableFields = [
      record.title,
      record.description,
      ...record.tools,
      ...record.tags,
    ];

    const matchesQuery =
      normalizedQuery === "" ||
      searchableFields.some((field) =>
        field.toLowerCase().includes(normalizedQuery),
      );

    return matchesType && matchesCategory && matchesQuery;
  });

  // 정렬
  const sortedRecords = [...filteredRecords].sort((a, b) => {
    switch (sort) {
      case "bookmarked":
        return b.bookmarkedAt.localeCompare(a.bookmarkedAt);

      case "popular":
        return b.popularityScore - a.popularityScore;

      case "views":
        return b.viewCount - a.viewCount;

      case "bookmarks":
        return b.bookmarkCount - a.bookmarkCount;

      case "latest":
      default:
        return b.date.localeCompare(a.date);
    }
  });

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-moaft-gap-l">
      <LibraryFilterBar
        isBookmarked={isBookmarked}
        outputType={outputType}
        selectedCategories={selectedCategories}
        query={query}
        sort={sort}
        onOutputTypeChange={handleOutputTypeChange}
        onCategoryChange={handleCategoryChange}
        onQueryChange={setQuery}
        onSortChange={setSort}
      />

      <LibraryRecordList
        key={JSON.stringify([
          outputType,
          selectedCategories,
          query,
          sort,
        ])}
        records={sortedRecords}
        type={isBookmarked ? "shared" : "personal"}
        query={query}
        isPersonalEmpty={isPersonalEmpty}
        onPageChange={onPageChange}
      />
    </div>
  );
}

export default function LibraryPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const mainRef = useRef<HTMLElement>(null);

  const activeTab =
    searchParams.get("tab") === "saved" ? "saved" : "mine";

  const isBookmarked = activeTab === "saved";

  const scrollToTop = () => {
    mainRef.current?.scrollTo({ top: 0 });
  };

  const handleTabChange = (tab: "mine" | "saved") => {
    setSearchParams({ tab });
    scrollToTop();
  };

  return (
    <div className="flex h-dvh overflow-hidden bg-surface-light">
      <Sidebar
        profileSrc={masterSymbol}
        onBrandClick={() => navigate("/home")}
        onItemNavigate={(href) => navigate(href)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="shrink-0 bg-surface-light">
          <Header type="title" title="보관함" />

          <div className="border-b border-border-neutral-default px-moaft-padding-xl">
            <LNB>
              <LNBItem
                label="내 기록"
                selected={activeTab === "mine"}
                onClick={() => handleTabChange("mine")}
              />

              <LNBItem
                label="북마크한 기록"
                selected={activeTab === "saved"}
                onClick={() => handleTabChange("saved")}
              />
            </LNB>
          </div>
        </div>

        <main
          ref={mainRef}
          data-lenis-prevent-wheel
          className="min-h-0 flex-1 overflow-y-auto px-moaft-padding-xxl py-moaft-padding-xl"
        >
          <LibraryContent
            key={activeTab}
            isBookmarked={isBookmarked}
            onPageChange={scrollToTop}
          />
        </main>
      </div>
    </div>
  );
}