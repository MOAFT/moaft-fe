import { useRef, useState } from "react";

import Badge from "../ui/Badge";
import TagChip from "../ui/TagChip";
import IconButton from "../ui/IconButton";
import Tooltip from "../ui/Tooltip";

import SumBox from "../record/SumBox";
import StepListItem from "../record/StepListItem";
import StepHeader from "../record/StepHeader";
import ProcessWorkDescription from "../record/ProcessWorkDescription";
import PromptCard from "../record/cards/PromptCard";
import ResultFilePreview from "../record/ResultFilePreview";

import defaultAvatar from "../../assets/icons/default_avatar.png";
import iconInfo from "../../assets/icons/IconInfo.svg";
import aiResultPlaceholder from "../../assets/records/ai-result-placeholder.png";

import type {
  ProcessStep,
  PromptCardData,
} from "../../types/recordCreation";

type LandingProcessStep = ProcessStep & {
  image?: string;
  promptCards?: PromptCardData[];
  isFinal?: boolean;
};

export type LandingProcessDetailRecord = {
  title: string;
  authorId: string;
  date: string;
  type: string;
  category: string;
  hashtags: string[];
  steps: LandingProcessStep[];
  allowCopy: boolean;
  workDescription?: string;
  method?: "manual" | "progress";
  authorAvatar?: string;
};

type LandingProcessRecordDetailProps = {
  record: LandingProcessDetailRecord;
};

export default function LandingProcessRecordDetail({
  record,
}: LandingProcessRecordDetailProps) {
  const processSteps = record.steps.filter(
    (step) => !step.isFinal
  );

  const finalStep = record.steps.find(
    (step) => step.isFinal
  );

  const [selectedStepId, setSelectedStepId] =
    useState(
      processSteps[0]?.id ?? finalStep?.id ?? ""
    );

  const contentRef = useRef<HTMLElement>(null);

  const tools = [
    ...new Set(
      record.steps.flatMap((step) => step.tool)
    ),
  ];

  const selectedStep = record.steps.find(
    (step) => step.id === selectedStepId
  );

  const selectedStepNumber =
    processSteps.findIndex(
      (step) => step.id === selectedStepId
    ) + 1;

  const selectStep = (stepId: string) => {
    if (stepId === selectedStepId) return;

    setSelectedStepId(stepId);

    contentRef.current?.scrollTo({
      top: 0,
    });
  };

  return (
    <div
      className="
        flex min-h-0 w-full flex-1 flex-col
        overflow-y-auto
        lg:flex-row lg:overflow-hidden
      "
    >
      {/* 좌측 기록 정보 영역 */}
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
        {/* 기록 기본 정보 */}
        <section className="flex shrink-0 flex-col gap-moaft-gap-l">
          <div className="flex flex-col gap-moaft-gap-s">
            <div className="flex flex-wrap items-center gap-moaft-gap-xs">
              <Badge
                label={
                  record.method === "manual"
                    ? "Manual"
                    : "Progress"
                }
                type="solid"
                size="S"
                leadingIcon={false}
              />

              <Badge
                label={record.type}
                type="subtle"
                size="S"
                leadingIcon={false}
              />
            </div>

            <h2
              className="
                line-clamp-2 break-words
                typo-ko-title-2-semibold
                text-fg-neutral-title
              "
              title={record.title}
            >
              {record.title}
            </h2>

            <ProcessWorkDescription
              value={record.workDescription}
            />
          </div>

          {/* 태그 */}
          {record.hashtags.length > 0 && (
            <div
              className="
                flex flex-wrap items-center
                gap-x-moaft-gap-xs gap-y-moaft-gap-s
              "
            >
              {record.hashtags.map((tag, index) => (
                <TagChip
                  key={`${tag}-${index}`}
                  label={
                    tag.startsWith("#")
                      ? tag
                      : `#${tag}`
                  }
                  style="neutral"
                  removeButton={false}
                  className="
                    !h-auto min-h-8 !max-w-full
                    !shrink !whitespace-normal
                    [&>span]:min-w-0
                    [&>span]:whitespace-normal
                    [&>span]:break-words
                  "
                />
              ))}
            </div>
          )}

          {/* 세부 카테고리, 사용 도구, 작성자 정보 */}
          <SumBox
            category={record.category}
            tools={tools}
            authorId={record.authorId}
            authorAvatar={
              record.authorAvatar ?? defaultAvatar
            }
            authorFallbackSrc={defaultAvatar}
            date={record.date}
            showAuthorDivider
          />
        </section>

        {/* 제작 과정 단계 목록 */}
        <section className="flex flex-col gap-moaft-gap-l">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-moaft-gap-xs">
              <h3 className="typo-ko-heading-2-semibold text-fg-neutral-title">
                단계 확인
              </h3>

              <Tooltip label="단계별 제작 과정을 확인할 수 있어요.">
                <IconButton
                  icon={
                    <img
                      src={iconInfo}
                      alt=""
                    />
                  }
                  ariaLabel="단계 확인 안내"
                  size="L"
                />
              </Tooltip>
            </div>

            <span className="typo-ko-label-2-regular text-fg-neutral-description">
              {processSteps.length}개
            </span>
          </div>

          <div className="flex flex-col gap-moaft-gap-s">
            {/* 최종 결과물 */}
            {finalStep && (
              <StepListItem
                type="view"
                title="최종 결과물"
                description={
                  tools.join(", ") || "사용 도구"
                }
                final
                active={
                  selectedStepId === finalStep.id
                }
                showNumber={false}
                badge={false}
                showCheckmark={false}
                handle={false}
                trailingAction={false}
                thumbnailSrc={
                  finalStep.image ??
                  aiResultPlaceholder
                }
                onClick={() =>
                  selectStep(finalStep.id)
                }
              />
            )}

            {/* 제작 과정 */}
            {processSteps.map((step, index) => (
              <StepListItem
                key={step.id}
                type="view"
                title={step.title}
                description={
                  step.tool.join(", ") ||
                  "사용 도구"
                }
                stepNumber={index + 1}
                active={selectedStepId === step.id}
                badge={false}
                showCheckmark={false}
                handle={false}
                trailingAction={false}
                onClick={() => selectStep(step.id)}
              />
            ))}
          </div>
        </section>
      </aside>

      {/* 우측 기록 상세 콘텐츠 */}
      <section
        ref={contentRef}
        aria-label="기록 상세 내용"
        data-lenis-prevent
        className="
          min-w-0 flex-1
          bg-surface-subtle
          lg:h-full lg:min-h-0
          lg:overflow-y-auto
          lg:overscroll-y-contain
        "
      >
        <div
          className="
            mx-auto flex w-full max-w-[1040px]
            flex-col gap-moaft-gap-xl
            px-moaft-padding-xxl
            pb-moaft-padding-xxl pt-[60px]
          "
        >
          {selectedStep ? (
            selectedStep.isFinal ? (
              <>
                {/* 최종 결과물 헤더 */}
                <div
                  className="
                    rounded-moaft-m
                    bg-surface-light
                    p-moaft-padding-l
                  "
                >
                  <h2 className="typo-ko-heading-2-semibold text-fg-neutral-title">
                    최종 결과물
                  </h2>
                </div>

                <div
                  className="
                    h-[581px] w-full overflow-hidden
                    rounded-moaft-m bg-surface-light
                  "
                >
                  <ResultFilePreview
                    src={
                      selectedStep.image ??
                      aiResultPlaceholder
                    }
                    alt={`${record.title} 최종 결과물`}
                    className="h-full w-full"
                  />
                </div>
              </>
            ) : (
              <>
                {/* 선택한 제작 과정 단계 */}
                <StepHeader
                  mode="view"
                  status="filled"
                  titleValue={selectedStep.title}
                  stepNumber={selectedStepNumber}
                  showNumber
                  models={selectedStep.tool}
                  wrapModels
                  className="
                    [&>div>div:first-child]:order-last
                  "
                />

                <div
                  className="
                    grid grid-cols-1
                    items-start gap-moaft-gap-l
                    min-[1300px]:grid-cols-[minmax(0,1fr)_420px]
                  "
                >
                  {/* 단계별 결과물 */}
                  <section className="flex min-w-0 flex-col gap-moaft-gap-m">
                    <h3 className="typo-ko-body-regular text-fg-neutral-description">
                      단계별 결과물
                    </h3>

                    <div
                      className="
                        h-[540px] w-full
                        overflow-hidden rounded-moaft-m
                        bg-surface-light
                      "
                    >
                      <ResultFilePreview
                        src={
                          selectedStep.image ??
                          aiResultPlaceholder
                        }
                        alt={`${selectedStep.title} 결과물`}
                        className="h-full w-full"
                      />
                    </div>
                  </section>

                  {/* 프롬프트 및 설명 */}
                  <section className="flex min-w-0 flex-col gap-moaft-gap-m">
                    <h3 className="typo-ko-body-regular text-fg-neutral-description">
                      프롬프트 및 설명
                    </h3>

                    <div className="flex flex-col gap-moaft-gap-m">
                      {(selectedStep.promptCards ?? []).map(
                        (card, index) => (
                          <PromptCard
                            key={card.id}
                            type={card.type}
                            mode="view"
                            description={card.description}
                            prompt={card.prompt}
                            expanded={index === 0}
                            copyButton={record.allowCopy}
                            className="w-full !max-w-none"
                          />
                        )
                      )}

                      {(selectedStep.promptCards ?? [])
                        .length === 0 && (
                        <div
                          className="
                            rounded-moaft-m border
                            border-border-neutral-default
                            bg-surface-light
                            p-moaft-padding-l
                            typo-ko-label-2-regular
                            text-fg-neutral-description
                          "
                        >
                          등록된 프롬프트나 설명이 없어요.
                        </div>
                      )}
                    </div>
                  </section>
                </div>
              </>
            )
          ) : (
            <p className="typo-ko-body-regular text-fg-neutral-description">
              확인할 단계가 없어요.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}