import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../../components/layout/Sidebar";
import Header from "../../components/layout/Header";
import SearchBar from "../../components/ui/SearchBar";

import ExploreFilterBar, {
  type ExploreOutputFilter,
  type ExploreSort,
} from "../../components/explore/ExploreFilterBar";

import ExploreRecordList from "../../components/explore/ExploreRecordList";
import PopularCreators from "../../components/explore/PopularCreators";

import {
  MOCK_EXPLORE_RECORDS,
  MOCK_POPULAR_CREATORS,
} from "../../mocks/explore";

import defaultAvatar from "../../assets/icons/default_avatar.png";

type ExploreStatus = "success" | "loading" | "error";

// [API 연결] 추천 기록 응답으로 대체
const MOCK_RECOMMENDED_RECORDS =
  MOCK_EXPLORE_RECORDS.slice(0, 6);

// 개발 환경에서만 로딩 및 실패 UI 확인
const previewStatus = import.meta.env.DEV
  ? import.meta.env.VITE_EXPLORE_MOCK_STATE
  : undefined;

const INITIAL_STATUS: ExploreStatus =
  previewStatus === "loading" || previewStatus === "error"
    ? previewStatus
    : "success";

export default function ExplorePage() {
  const navigate = useNavigate();

  const [status, setStatus] =
    useState<ExploreStatus>(INITIAL_STATUS);

  const [query, setQuery] = useState("");
  const [outputType, setOutputType] =
    useState<ExploreOutputFilter>("전체");
  const [selectedCategories, setSelectedCategories] =
    useState<string[]>([]);
  const [sort, setSort] = useState<ExploreSort>("latest");

  // 개발용 로딩 미리보기. 실제 API 연동 시 제거
  useEffect(() => {
    if (!import.meta.env.DEV || status !== "loading") return;

    const timer = window.setTimeout(() => {
      setStatus("success");
    }, 2000);

    return () => window.clearTimeout(timer);
  }, [status]);

  // [API 연결] 조회 재요청으로 대체
  const handleRetry = () => {
    if (import.meta.env.DEV) {
      setStatus("loading");
    }
  };

  const handleOutputTypeChange = (type: ExploreOutputFilter) => {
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

  const handleResetFilters = () => {
    setQuery("");
    setOutputType("전체");
    setSelectedCategories([]);
  };

  const normalizedQuery = query.trim().toLowerCase();

  // 결과물 유형, 세부 카테고리 및 검색어 필터링
  const filteredRecords = MOCK_EXPLORE_RECORDS.filter((record) => {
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

  // 정렬 조건 적용
  const sortedRecords = [...filteredRecords].sort((a, b) => {
    switch (sort) {
      case "popular":
        return b.popularityScore - a.popularityScore;
      case "bookmarks":
        return b.bookmarkCount - a.bookmarkCount;
      case "latest":
      default:
        return b.date.localeCompare(a.date);
    }
  });

  return (
    <div className="flex h-dvh overflow-hidden bg-surface-light">
      <Sidebar
        profileSrc={defaultAvatar}
        onBrandClick={() => navigate("/home")}
        onItemNavigate={(href) => navigate(href)}
      />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <Header
          type="title"
          title="탐색"
          className="border-b border-border-neutral-weak"
          rightContent={
            <div className="min-w-0 w-full max-w-[560px]">
              <SearchBar
                value={query}
                onChange={setQuery}
                placeholder="제목, 설명, 도구, 태그"
                className="w-full! rounded-moaft-full!"
              />
            </div>
          }
        />

        <main
          data-lenis-prevent-wheel
          className="
            min-h-0 flex-1 overflow-y-auto
            px-moaft-padding-xxl py-moaft-padding-xl
          "
        >
          <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-moaft-gap-l">
            <ExploreFilterBar
              outputType={outputType}
              selectedCategories={selectedCategories}
              sort={sort}
              onOutputTypeChange={handleOutputTypeChange}
              onCategoryChange={handleCategoryChange}
              onSortChange={setSort}
            />

            {/* 공개 기록 목록 및 인기 크리에이터 */}
            <div className="flex min-w-0 items-start gap-moaft-gap-xl pt-moaft-padding-s max-[1000px]:flex-col">
              <ExploreRecordList
                records={sortedRecords}
                recommendedRecords={MOCK_RECOMMENDED_RECORDS}
                query={query}
                status={status}
                animateResults={INITIAL_STATUS !== "success"}
                onResetFilters={handleResetFilters}
                onRetry={handleRetry}
              />

              <PopularCreators
                creators={MOCK_POPULAR_CREATORS}
                status={status}
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}