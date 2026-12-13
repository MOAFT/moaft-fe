import Badge from "../ui/Badge";
import TagChip from "../ui/TagChip";
import SumBox from "./SumBox";

type VariationRecordInfoProps = {
  title: string; // 기록 제목
  type: string; // 결과물 유형 (이미지 등)
  hashtags: string[];
  category: string; // 세부 카테고리
  tools: string[]; // 베리에이션 전체에서 사용한 도구
  authorId: string;
  authorAvatar: string;
  date: string; // 2026.12.23 형식
  showAuthorDivider?: boolean;
  className?: string;
};

// 생성 모음 기록의 배지·제목·해시태그·요약 정보 (설정 및 미리보기, 기록 상세에서 사용)
export default function VariationRecordInfo({
  title,
  type,
  hashtags,
  category,
  tools,
  authorId,
  authorAvatar,
  date,
  showAuthorDivider,
  className = "",
}: VariationRecordInfoProps) {
  return (
    <section className={`flex flex-col gap-moaft-gap-l ${className}`}>
      <div className="flex flex-col gap-moaft-gap-s">
        <div className="flex gap-moaft-gap-xs">
          <Badge label="Variation" leadingIcon={false} type="solid" />
          <Badge label={type} leadingIcon={false} type="subtle" />
        </div>
        <h2 className="break-keep typo-ko-title-2-semibold text-fg-neutral-title [overflow-wrap:anywhere]">
          {title}
        </h2>
      </div>

      {hashtags.length > 0 && (
        <div className="flex flex-wrap gap-x-moaft-gap-xs gap-y-moaft-gap-s">
          {hashtags.map((tag) => (
            <TagChip key={tag} label={tag} style="neutral" removeButton={false} />
          ))}
        </div>
      )}

      <SumBox
        category={category}
        tools={tools}
        authorId={authorId}
        authorAvatar={authorAvatar}
        authorFallbackSrc={authorAvatar}
        date={date}
        showAuthorDivider={showAuthorDivider}
      />
    </section>
  );
}
