import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import ActionButton from "../../components/ui/ActionButton";
import TextButton from "../../components/ui/TextButton";
import VariationCompareItem from "../../components/record/VariationCompareItem";
import VariationComparePanel from "../../components/record/VariationComparePanel";
import VariationRecordInfo from "../../components/record/VariationRecordInfo";
import { MOCK_CURRENT_USER_ID } from "../../mocks/common";
import { MOCK_VARIATION_RECORD } from "../../mocks/variationRecord";
import {
  loadSharedVariationRecord,
  type VariationRecordView,
} from "../../utils/variationDraft";

import masterLogoGuestShare from "../../assets/icons/MasterLogoGuestShare.svg";
import masterSymbol from "../../assets/icons/MasterSymbol.svg";
import iconForward from "../../assets/icons/IconForwardStrong.svg";
import iconViewOff from "../../assets/icons/IconView-off.svg";

function SharedVariationDetail({ record }: { record: VariationRecordView }) {
  const { variations } = record;
  const [leftId, setLeftId] = useState(variations[0]?.id ?? null);
  const [rightId, setRightId] = useState(variations[1]?.id ?? null);
  const [showCompareInfo, setShowCompareInfo] = useState(false);
  const tools = [...new Set(variations.flatMap((variation) => variation.tools))];

  return (
    <main className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
      <aside
        data-lenis-prevent-wheel
        className="flex shrink-0 flex-col gap-moaft-gap-xl bg-surface-light px-moaft-padding-xl py-moaft-padding-xxl lg:w-[400px] lg:overflow-y-auto"
      >
        <VariationRecordInfo
          title={record.title}
          type={record.type}
          hashtags={record.hashtags}
          category={record.category}
          tools={tools}
          authorId={MOCK_CURRENT_USER_ID}
          authorAvatar={masterSymbol}
          date={record.date}
          showAuthorDivider
          className="[&_h2]:line-clamp-2"
        />
        <div>
          <VariationComparePanel
            variations={variations}
            leftId={leftId}
            rightId={rightId}
            onLeftChange={setLeftId}
            onRightChange={setRightId}
            onInfoClick={() => setShowCompareInfo((visible) => !visible)}
          />
          {showCompareInfo && (
            <p role="status" className="mt-2 typo-ko-label-2-regular text-fg-neutral-description">
              결과01과 결과02에서 결과물을 하나씩 선택해 비교할 수 있어요.
            </p>
          )}
        </div>
      </aside>

      <section
        aria-label="결과물 비교"
        data-lenis-prevent-wheel
        className="min-w-0 flex-1 px-moaft-padding-xxl pb-moaft-padding-xxl pt-moaft-gap-xxl lg:overflow-y-auto"
      >
        <div className="grid gap-moaft-gap-l sm:grid-cols-2">
          {[leftId, rightId].map((id, index) => (
            <VariationCompareItem
              key={`${index}:${id}`}
              variation={variations.find((variation) => variation.id === id) ?? null}
              coverImage
              copyButton={record.allowCopy}
            />
          ))}
        </div>
      </section>
    </main>
  );
}

function VariationShareRecord({ shareId }: { shareId: string }) {
  const navigate = useNavigate();
  const [record, setRecord] = useState<VariationRecordView | null>();

  useEffect(() => {
    let cancelled = false;

    void loadSharedVariationRecord(shareId)
      .then((saved) => {
        if (!cancelled) setRecord(saved ?? MOCK_VARIATION_RECORD);
      })
      .catch(() => {
        if (!cancelled) setRecord(MOCK_VARIATION_RECORD);
      });

    return () => {
      cancelled = true;
    };
  }, [shareId]);

  return (
    <div className="flex h-dvh flex-col bg-surface-subtle">
      <header className="flex min-h-[84px] shrink-0 flex-wrap items-center justify-between gap-moaft-gap-s border-b border-border-neutral-weak bg-surface-light px-moaft-padding-xl py-moaft-padding-s sm:h-[84px] sm:flex-nowrap sm:py-0">
        <div className="grid h-12 w-[88px] shrink-0 place-items-center sm:h-[88px]">
          <img src={masterLogoGuestShare} alt="Moaft" />
        </div>
        <div className="flex flex-wrap items-center gap-x-moaft-gap-l gap-y-moaft-gap-xs sm:flex-nowrap">
          <TextButton label="다른 노하우 보기" onClick={() => navigate("/discover")} />
          <ActionButton label="로그인하고 저장하기" href="/login" />
        </div>
      </header>

      {record === undefined ? (
        <main className="grid flex-1 place-items-center">
          <p role="status" className="typo-ko-body-regular text-fg-neutral-description">
            기록을 불러오는 중이에요.
          </p>
        </main>
      ) : record ? (
        <SharedVariationDetail record={record} />
      ) : (
        <main className="grid flex-1 place-items-center px-moaft-padding-xl">
          <div className="flex w-full max-w-[297px] flex-col items-center gap-moaft-gap-l text-center">
            <div className="grid size-[42px] place-items-center rounded-moaft-full bg-surface-light">
              <img src={iconViewOff} alt="" className="size-6" />
            </div>
            <div className="flex flex-col gap-moaft-gap-s">
              <h1 className="typo-ko-heading-2-semibold text-fg-neutral-title">
                볼 수 없는 기록이에요
              </h1>
              <p className="typo-ko-body-regular text-fg-neutral-description">
                작성자가 공개를 중단했거나 삭제한 기록이에요.
              </p>
            </div>
            <ActionButton
              href="/discover"
              label="다른 작업 둘러보기"
              variant="tertiary"
              size="S"
              trailingIcon={<img src={iconForward} alt="" />}
            />
          </div>
        </main>
      )}
    </div>
  );
}

export default function VariationShareRecordPage() {
  const { shareId = "" } = useParams();
  return <VariationShareRecord key={shareId} shareId={shareId} />;
}
