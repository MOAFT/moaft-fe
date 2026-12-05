
import { useState } from "react";

import LandingHeader from "./LandingHeader";
import LoginModal from "../auth/LoginModal";

import FilterChip from "../../components/ui/FilterChip";
import ActionButton from "../../components/ui/ActionButton";
import RecordCard from "../../components/common/RecordCard";

const FILTERS = ["전체", "이미지", "영상", "글", "프로젝트"] as const;

type Filter = (typeof FILTERS)[number];
type Category = Exclude<Filter, "전체">;

type DiscoverRecord = {
  id: string;
  title: string;
  authorId: string;
  date: string;
  category: Category;
  thumbnailSrc?: string;
};

const SAMPLE_RECORDS: DiscoverRecord[] = [
  {
    id: "1",
    title: "봄 캠페인 포스터 시안",
    authorId: "moaft_kim",
    date: "2026.11.24",
    category: "이미지",
  },
  {
    id: "2",
    title: "30초 제품 소개 영상 편집",
    authorId: "dayoung",
    date: "2026.11.24",
    category: "영상",
  },
  {
    id: "3",
    title: "뉴스레터 카피 다듬기",
    authorId: "hello_ji",
    date: "2026.11.23",
    category: "글",
  },
  {
    id: "4",
    title: "모바일 앱 온보딩 플로우",
    authorId: "uxmin",
    date: "2026.11.23",
    category: "프로젝트",
  },
  {
    id: "5",
    title: "브랜드 로고 컨셉 탐색",
    authorId: "sora_d",
    date: "2026.11.22",
    category: "이미지",
  },
  {
    id: "6",
    title: "인터뷰 요약 자동화",
    authorId: "notes_lab",
    date: "2026.11.22",
    category: "글",
  },
  {
    id: "7",
    title: "숏폼 인트로 모션",
    authorId: "motion_h",
    date: "2026.11.21",
    category: "영상",
  },
  {
    id: "8",
    title: "랜딩페이지 와이어프레임",
    authorId: "pagemaker",
    date: "2026.11.21",
    category: "프로젝트",
  },
  {
    id: "9",
    title: "제품 상세 이미지 보정",
    authorId: "jin_photo",
    date: "2026.11.20",
    category: "이미지",
  },
  {
    id: "10",
    title: "발표 스크립트 초안 작성",
    authorId: "talk_min",
    date: "2026.11.20",
    category: "글",
  },
  {
    id: "11",
    title: "캐릭터 일러스트 시리즈",
    authorId: "dooly_art",
    date: "2026.11.19",
    category: "이미지",
  },
  {
    id: "12",
    title: "서비스 소개 영상 구성",
    authorId: "clipper",
    date: "2026.11.19",
    category: "영상",
  },
];

export default function DiscoverPage() {
  const [selectedFilter, setSelectedFilter] =
    useState<Filter>("전체");

  const [showLogin, setShowLogin] = useState(false);

  const openLogin = () => setShowLogin(true);

  const filteredRecords =
    selectedFilter === "전체"
      ? SAMPLE_RECORDS
      : SAMPLE_RECORDS.filter(
          (record) => record.category === selectedFilter
        );

  return (
    <div className="flex min-h-screen w-full flex-col bg-surface-light">
      <LandingHeader
        activeTab="explore"
        onOpenLogin={openLogin}
      />

      <main className="flex flex-1 flex-col w-full pt-24.25">
        <section
          className="
            mx-auto flex w-full max-w-[1144px]
            flex-col items-center gap-12
            px-5 pt-20 pb-30 xl:px-0
          "
        >
          {/* 제목 및 설명 */}
          <div className="flex flex-col items-center gap-4 text-center">
            <h1 className="typo-ko-display-2-bold text-fg-neutral-title">
              다른 작업은
              <br />
              어떻게 기록되었을까요?
            </h1>

            <p
              className="
                max-w-[760px]
                font-ko-brand font-moaft-regular
                text-moaft-20 leading-moaft-28
                tracking-moaft-normal text-fg-neutral-caption
              "
            >
              이미지, 영상, 글부터 프로젝트까지 다양한 결과물이
              <br />
              어떤 프롬프트와 제작 과정을 거쳐 완성되었는지
              살펴보세요.
            </p>
          </div>

          {/* 카테고리 필터 */}
          <div
            role="group"
            aria-label="결과물 유형 필터"
            className="flex flex-wrap justify-center gap-moaft-gap-m"
          >
            {FILTERS.map((filter) => (
              <FilterChip
                key={filter}
                label={filter}
                selected={selectedFilter === filter}
                onClick={() => setSelectedFilter(filter)}
              />
            ))}
          </div>

          {/* 공개 기록 목록 */}
          <div
            className="
              grid w-full grid-cols-1
              gap-x-moaft-gap-m gap-y-8
              sm:grid-cols-2 lg:grid-cols-3
            "
          >
            {filteredRecords.map((record) => (
              <RecordCard
                key={record.id}
                type="shared"
                title={record.title}
                authorId={record.authorId}
                date={record.date}
                thumbnailSrc={record.thumbnailSrc}
                categoryLabel={record.category}
                statusLabel=""
                fullWidth
                onBookmark={openLogin}
              />
            ))}
          </div>
        </section>

        <div
          aria-hidden="true"
          className="
            h-[190px] w-full shrink-0
            bg-linear-to-b
            from-surface-light to-fill-primary-default
          "
        />

        {/* 하단 CTA */}
        <section
          className="
            flex w-full grow flex-col
            items-center justify-center
            gap-4 bg-fill-primary-default
            px-5 py-24 text-center
          "
        >
          <h2 className="typo-ko-title-1-bold text-fg-neutral-inverse">
            당신의 제작 과정도
            <br />
            누군가의 새로운 시작이 될 수 있어요
          </h2>

          <p className="typo-ko-body-regular text-fg-neutral-inverse">
            결과물과 함께 프롬프트, 사용 도구, 작업 순서를 기록해
            보세요.
          </p>

          <ActionButton
            label="내 기록 시작하기"
            variant="secondary"
            size="L"
            onClick={openLogin}
          />
        </section>
      </main>

      <LoginModal
        isOpen={showLogin}
        onClose={() => setShowLogin(false)}
      />
    </div>
  );
}
