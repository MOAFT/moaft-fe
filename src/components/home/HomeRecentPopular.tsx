import { useNavigate } from "react-router-dom";

import RecordCard from "../record/cards/RecordCard";
import IconButton from "../ui/IconButton";
import TagChip from "../ui/TagChip";
import HomeRecordCarousel from "./HomeRecordCarousel";

import iconForward from "../../assets/icons/IconForward.svg";

import { MOCK_EXPLORE_RECORDS } from "../../mocks/explore";

// [API 연결] 최근 인기 기록 조회 응답으로 대체
const POPULAR_RECORDS = [...MOCK_EXPLORE_RECORDS].sort(
  (a, b) => b.popularityScore - a.popularityScore,
);

// [API 연결] 인기 태그 조회 응답으로 대체
const POPULAR_TAGS = ["그래픽 포스터", "실사 영상", "Claude"];

export default function HomeRecentPopular() {
  const navigate = useNavigate();

  return (
    <section
      aria-label="최근 인기"
      className="flex min-w-0 w-full flex-col gap-moaft-gap-m"
    >
      {/* 제목 및 탐색 화면 이동 */}
      <div className="flex items-center gap-moaft-gap-xs px-moaft-padding-xs">
        <h2 className="typo-ko-heading-2-semibold text-fg-neutral-title">
          최근 인기
        </h2>

        <IconButton
          icon={<img src={iconForward} alt="" />}
          ariaLabel="탐색 화면으로 이동"
          onClick={() => navigate("/explore")}
        />
      </div>

      {/* 인기 태그 */}
      <div className="flex flex-wrap items-center gap-moaft-gap-s px-moaft-padding-xs">
        {POPULAR_TAGS.map((tag) => (
          <TagChip
            key={tag}
            label={tag}
            style="tertiary"
            removeButton={false}
          />
        ))}
      </div>

      {/* 인기 기록 목록 */}
      <HomeRecordCarousel label="최근 인기">
        {POPULAR_RECORDS.map((record) => (
          <RecordCard
            key={record.id}
            type="personal"
            title={record.title}
            date={record.date}
            thumbnailSrc={record.thumbnailSrc}
            statusLabel={record.statusLabel}
            categoryLabel={record.outputType}
            className="min-w-0! max-w-none!"
          />
        ))}
      </HomeRecordCarousel>
    </section>
  );
}