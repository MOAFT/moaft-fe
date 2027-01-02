import { useState } from "react";

import VariationRecordInfo from "../record/VariationRecordInfo";
import VariationComparePanel from "../record/VariationComparePanel";
import VariationCompareItem from "../record/VariationCompareItem";

import defaultAvatar from "../../assets/icons/default_avatar.png";

import type { VariationItem } from "../../types/recordCreation";

export type LandingVariationDetailRecord = {
  title: string;
  authorId: string;
  date: string;
  type: string;
  category: string;
  hashtags: string[];
  variations: VariationItem[];
  allowCopy: boolean;
  authorAvatar?: string;
};

type LandingVariationRecordDetailProps = {
  record: LandingVariationDetailRecord;
};

export default function LandingVariationRecordDetail({
  record,
}: LandingVariationRecordDetailProps) {
  const { variations } = record;

  const [leftId, setLeftId] = useState<string | null>(
    variations[0]?.id ?? null
  );

  const [rightId, setRightId] = useState<string | null>(
    variations[1]?.id ?? null
  );

  const [showCompareInfo, setShowCompareInfo] =
    useState(false);

  const tools = [
    ...new Set(
      variations.flatMap((variation) => variation.tools)
    ),
  ];

  return (
    <div
      className="
        flex min-h-0 w-full flex-1 flex-col
        overflow-y-auto
        lg:flex-row lg:overflow-hidden
      "
    >
      {/* 좌측 기록 정보 및 비교 대상 선택 */}
      <aside
        data-lenis-prevent
        className="
          flex shrink-0 flex-col
          gap-moaft-gap-xl bg-surface-light
          px-moaft-padding-xl pb-moaft-padding-xxl
          pt-[72px]
          lg:h-full lg:min-h-0 lg:w-[400px]
          lg:overflow-y-auto
          lg:overscroll-y-contain
        "
      >
        <VariationRecordInfo
          title={record.title}
          type={record.type}
          hashtags={record.hashtags}
          category={record.category}
          tools={tools}
          authorId={record.authorId}
          authorAvatar={
            record.authorAvatar ?? defaultAvatar
          }
          date={record.date}
          showAuthorDivider
          className="[&_h2]:line-clamp-2"
        />

        {/* 비교할 결과물 선택 */}
        <div className="flex flex-col gap-moaft-gap-s">
          <VariationComparePanel
            variations={variations}
            leftId={leftId}
            rightId={rightId}
            onLeftChange={setLeftId}
            onRightChange={setRightId}
            onInfoClick={() =>
              setShowCompareInfo((visible) => !visible)
            }
          />

          {showCompareInfo && (
            <p
              role="status"
              className="
                typo-ko-label-2-regular
                text-fg-neutral-description
              "
            >
              결과01과 결과02에서 결과물을 하나씩 선택해
              비교할 수 있어요.
            </p>
          )}
        </div>
      </aside>

      {/* 우측 결과물 비교 영역 */}
      <section
        aria-label="결과물 비교"
        data-lenis-prevent
        className="
          min-w-0 flex-1 bg-surface-subtle
          lg:h-full lg:min-h-0
          lg:overflow-y-auto
          lg:overscroll-y-contain
        "
      >
        <div
          className="
            mx-auto w-full max-w-[1040px]
            px-moaft-padding-xxl
            pb-moaft-padding-xxl pt-[60px]
          "
        >
          <div
            className="
              grid grid-cols-1
              items-start gap-moaft-gap-l
              min-[1200px]:grid-cols-2
              [&>div>div:first-child>div>div:first-child]:order-last
            "
          >
            {[leftId, rightId].map((id, index) => (
              <VariationCompareItem
                key={`${index}:${id}`}
                variation={
                  variations.find(
                    (variation) => variation.id === id
                  ) ?? null
                }
                coverImage
                copyButton={record.allowCopy}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}