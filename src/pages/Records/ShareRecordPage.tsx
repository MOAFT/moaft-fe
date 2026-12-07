import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import StepListItem from "../../components/record/StepListItem";
import SumBox from "../../components/record/SumBox";
import TagChip from "../../components/ui/TagChip";
import PromptHeader from "../../components/record/PromptHeader";
import PromptCard from "../../components/record/cards/PromptCard";
import ResultFilePreview from "../../components/record/ResultFilePreview";
import TextButton from "../../components/ui/TextButton";

import masterLogo from "../../assets/icons/MasterLogo.svg";
import masterSymbol from "../../assets/icons/MasterSymbol.svg";
import iconViewOff from "../../assets/icons/IconView-off.svg";
import iconSign from "../../assets/icons/IconSign.svg";
import aiResultPlaceholder from "../../assets/records/ai-result-placeholder.png";
import { MOCK_CURRENT_USER_ID } from "../../mocks/common";

import type {
  ProcessRecordReviewState,
  ProcessStep,
  PromptCardData,
  RecordInfo,
} from "../../types/recordCreation";
import { getRecordDraft } from "../../utils/recordDraftDB";

type SharedStep = ProcessStep & {
  image?: string;
  file?: File;
  promptCards?: PromptCardData[];
  isFinal?: boolean;
};

type SharedRecord = ProcessRecordReviewState & {
  title: string;
  type: string;
  category: string;
  hashtags: string[];
  steps: SharedStep[];
  recordInfo?: RecordInfo;
  isPublic?: boolean;
  allowCopy?: boolean;
};

type StoredShareDraft = Partial<SharedRecord> & {
  draftTitle?: string;
  updatedAt?: string;
  reviewState?: Partial<ProcessRecordReviewState> & {
    steps?: SharedStep[];
    draftTitle?: string;
  };
  settingsState?: Partial<SharedRecord> & {
    draftTitle?: string;
  };
};

// 저장 데이터에서 화면에 필요한 기록 정보 추출
function toSharedRecord(data?: StoredShareDraft): SharedRecord | null {
  if (!data) return null;

  const settings = data.settingsState ?? data;
  const review = data.reviewState;

  const steps =
    (Array.isArray(settings.steps) && settings.steps.length > 0
      ? settings.steps
      : review?.steps) ?? [];

  const isPublic = settings.isPublic ?? data.isPublic ?? false;

  if (!Array.isArray(steps) || !isPublic) return null;

  return {
    title:
      settings.title ??
      settings.draftTitle ??
      review?.draftTitle ??
      "제목 없는 기록",
    type: settings.type ?? "",
    category: settings.category ?? "",
    hashtags: settings.hashtags ?? [],
    steps,
    recordInfo: settings.recordInfo ?? review?.recordInfo ?? data.recordInfo,
    processSteps: review?.processSteps ?? data.processSteps,
    selectedResultsByStep:
      review?.selectedResultsByStep ?? data.selectedResultsByStep,
    stepOrder: review?.stepOrder ?? data.stepOrder,
    isPublic,
    allowCopy: settings.allowCopy ?? data.allowCopy ?? false,
  };
}

// 첫 화면에서 선택할 단계
function getInitialStepId(steps: SharedStep[]) {
  const firstProcessStep = steps.find((step) => !step.isFinal);

  if (firstProcessStep) return firstProcessStep.id;
  if (steps.some((step) => step.isFinal)) return "final";

  return "";
}

// 저장 시각을 날짜 문구로 변환
function getDateLabel(updatedAt?: string) {
  const date = updatedAt ? new Date(updatedAt) : new Date();

  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString().slice(0, 10).replaceAll("-", ".");
  }

  return date.toISOString().slice(0, 10).replaceAll("-", ".");
}

// 이미지 파일의 미리보기 URL 관리
function useImageObjectUrl(file?: File) {
  const [objectUrl, setObjectUrl] = useState("");

  useEffect(() => {
    if (!file) {
      setObjectUrl("");
      return;
    }

    const nextObjectUrl = URL.createObjectURL(file);
    setObjectUrl(nextObjectUrl);

    return () => URL.revokeObjectURL(nextObjectUrl);
  }, [file]);

  return objectUrl;
}

export default function SharedRecordPage() {
  const navigate = useNavigate();
  const { shareId = "" } = useParams();

  const [record, setRecord] = useState<SharedRecord | null>(null);
  const [updatedAt, setUpdatedAt] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [selectedStepId, setSelectedStepId] = useState("");

  useEffect(() => {
    let isActive = true;

    setIsLoading(true);

    if (!shareId) {
      setRecord(null);
      setUpdatedAt("");
      setSelectedStepId("");
      setIsLoading(false);

      return () => {
        isActive = false;
      };
    }

    async function loadSharedRecord() {
      try {
        // 로컬 임시 저장소 조회. API 연동 시 교체
        const saved = await getRecordDraft<StoredShareDraft>(shareId);

        if (!isActive) return;

        const nextRecord = toSharedRecord(saved?.data);

        setRecord(nextRecord);
        setUpdatedAt(saved?.updatedAt ?? "");
        setSelectedStepId(nextRecord ? getInitialStepId(nextRecord.steps) : "");
      } catch (error) {
        if (!isActive) return;

        console.error("공유 기록 조회 실패", error);
        setRecord(null);
        setUpdatedAt("");
        setSelectedStepId("");
      } finally {
        if (isActive) setIsLoading(false);
      }
    }

    void loadSharedRecord();

    return () => {
      isActive = false;
    };
  }, [shareId]);

  // 같은 브라우저에서 공개 설정이 비공개로 바뀌면 열린 공유 화면도 숨김
  useEffect(() => {
    if (!shareId || typeof BroadcastChannel === "undefined") return;

    const channel = new BroadcastChannel("moaft-record-visibility");

    channel.onmessage = (
      event: MessageEvent<{ draftId?: string; isPublic?: boolean }>,
    ) => {
      if (event.data?.draftId !== shareId || event.data.isPublic !== false) {
        return;
      }

      setRecord(null);
      setUpdatedAt("");
      setSelectedStepId("");
      setIsLoading(false);
    };

    return () => channel.close();
  }, [shareId]);

  // 화면에 필요한 단계와 결과물 계산
  const processSteps = record?.steps.filter((step) => !step.isFinal) ?? [];
  const tools = Array.from(
    new Set(record?.steps.flatMap((step) => step.tool ?? []) ?? []),
  );
  const selectedStep = processSteps.find((step) => step.id === selectedStepId);
  const selectedStepNumber =
    processSteps.findIndex((step) => step.id === selectedStepId) + 1;
  const finalStep = record?.steps.find((step) => step.isFinal);
  const finalFile = finalStep?.file ?? record?.recordInfo?.finalResultFile;

  const finalImageFile =
    !finalStep?.image && finalFile?.type.startsWith("image/")
      ? finalFile
      : undefined;
  const generatedThumbnail = useImageObjectUrl(finalImageFile);
  const finalThumbnailSrc =
    finalStep?.image || generatedThumbnail || aiResultPlaceholder;

  // 조회 완료 전에는 빈 상태 숨김
  if (isLoading) return null;

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-surface-subtle">
      <header className="flex h-[84px] shrink-0 items-center justify-between border-b border-border-neutral-weak bg-surface-light px-6 py-4">
        <img
          src={masterLogo}
          alt="moaft"
          className="size-[88px] shrink-0 object-contain"
        />

        <button
          type="button"
          onClick={() => navigate("/login")}
          className="h-12 rounded-moaft-s bg-fill-primary-default px-6 typo-ko-label-1-medium text-fg-neutral-inverse"
        >
          로그인
        </button>
      </header>

      {record ? (
        <main className="flex min-h-0 flex-1 overflow-hidden">
          <aside className="h-full min-h-0 w-[400px] shrink-0 overflow-hidden bg-surface-light">
            <div className="flex h-full min-h-0 flex-col gap-10 px-6 py-8">
              <section className="shrink-0">
                <div className="flex flex-wrap items-center gap-1">
                  <span className="rounded-moaft-full bg-fill-tertiary-default px-2 py-1 typo-ko-caption-medium text-fg-neutral-inverse">
                    {record.recordInfo?.method === "manual"
                      ? "Manual"
                      : "Progress"}
                  </span>

                  <span className="rounded-moaft-full bg-fill-tertiary-assistive px-2 py-1 typo-ko-caption-medium text-fg-neutral-title">
                    {record.type || "이미지"}
                  </span>
                </div>

                <h2 className="mt-2 line-clamp-2 break-words typo-ko-title-2-semibold text-fg-neutral-title">
                  {record.title}
                </h2>

                <div className="mt-6 flex flex-wrap gap-1">
                  {record.hashtags.map((tag, index) => (
                    <TagChip
                      key={`${tag}-${index}`}
                      label={tag.startsWith("#") ? tag : `#${tag}`}
                      style="neutral"
                      removeButton={false}
                      className="!h-auto min-h-8 !max-w-full !shrink !whitespace-normal [&>span]:min-w-0 [&>span]:whitespace-normal [&>span]:break-words"
                    />
                  ))}
                </div>

                <SumBox
                  className="mt-6"
                  category={record.category || "세부 카테고리"}
                  tools={tools}
                  authorId={MOCK_CURRENT_USER_ID}
                  authorAvatar={masterSymbol}
                  authorFallbackSrc={masterSymbol}
                  date={getDateLabel(updatedAt)}
                />
              </section>

              <section className="flex min-h-0 flex-1 flex-col">
                <div className="mb-6 flex shrink-0 items-center justify-between">
                  <div className="flex items-center gap-1">
                    <h3 className="typo-ko-heading-2-semibold text-fg-neutral-title">
                      단계 확인
                    </h3>

                    <span className="relative size-6 shrink-0">
                      <img
                        src={iconSign}
                        alt=""
                        aria-hidden="true"
                        className="absolute left-1/2 top-1/2 size-11 max-w-none -translate-x-1/2 -translate-y-1/2"
                      />
                    </span>
                  </div>

                  <span className="typo-ko-label-2-regular text-fg-neutral-description">
                    {processSteps.length}개
                  </span>
                </div>

                <div
                  onWheel={(event) => {
                    event.preventDefault();
                    event.currentTarget.scrollTop += event.deltaY;
                  }}
                  className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain"
                >
                  <StepListItem
                    title="최종 결과물"
                    description={tools.join(", ") || "사용 도구"}
                    final
                    active={selectedStepId === "final"}
                    showNumber={false}
                    badge={false}
                    showCheckmark={false}
                    handle={false}
                    trailingAction={false}
                    thumbnailSrc={finalThumbnailSrc}
                    onClick={() => setSelectedStepId("final")}
                  />

                  {processSteps.map((step, index) => (
                    <StepListItem
                      key={step.id}
                      title={step.title}
                      description={step.tool.join(", ") || "사용 도구"}
                      stepNumber={index + 1}
                      active={selectedStepId === step.id}
                      badge={false}
                      showCheckmark={false}
                      handle={false}
                      trailingAction={false}
                      onClick={() => setSelectedStepId(step.id)}
                    />
                  ))}
                </div>
              </section>
            </div>
          </aside>

          <section
            onWheel={(event) => {
              event.preventDefault();
              event.currentTarget.scrollTop += event.deltaY;
            }}
            className="h-full min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain"
          >
            <div className="mx-auto w-full max-w-[1040px] px-8 pb-8 pt-[60px]">
              {selectedStepId === "final" ? (
                <>
                  <div className="flex min-h-[60px] items-center justify-between rounded-moaft-m bg-surface-light px-moaft-padding-l">
                    <h2 className="typo-ko-heading-2-semibold text-fg-neutral-title">
                      최종 결과물
                    </h2>

                    <TextButton
                      label="최종 결과물 닫기"
                      underline={false}
                      onClick={() =>
                        setSelectedStepId(processSteps[0]?.id ?? "")
                      }
                    />
                  </div>

                  <section className="mt-10">
                    <h3 className="mb-3 typo-ko-body-regular text-fg-neutral-description">
                      최종 결과물
                    </h3>

                    <div className="h-[540px] w-full max-w-[532px] overflow-hidden rounded-moaft-m bg-surface-light">
                      {record.recordInfo?.finalResultText ? (
                        <pre className="size-full overflow-auto whitespace-pre-wrap p-moaft-padding-l typo-ko-body-regular text-fg-neutral-title">
                          {record.recordInfo.finalResultText}
                        </pre>
                      ) : record.recordInfo?.finalResultUrl ? (
                        <a
                          href={record.recordInfo.finalResultUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex size-full items-center justify-center typo-ko-body-medium text-fg-accent-strong underline"
                        >
                          결과물 링크 열기
                        </a>
                      ) : (
                        <ResultFilePreview
                          file={finalFile}
                          src={
                            finalFile
                              ? undefined
                              : finalImageFile
                                ? finalThumbnailSrc
                                : finalStep?.image || aiResultPlaceholder
                          }
                          alt={`${record.title} 최종 결과물`}
                          className="h-full w-full"
                        />
                      )}
                    </div>
                  </section>
                </>
              ) : selectedStep ? (
                <>
                  <PromptHeader
                    mode="view"
                    titleValue={selectedStep.title}
                    stepNumber={selectedStepNumber}
                    models={selectedStep.tool}
                    className="h-[60px]"
                  />

                  <div className="mt-10 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,532px)_minmax(0,420px)]">
                    <section className="min-w-0">
                      <h3 className="mb-3 typo-ko-body-regular text-fg-neutral-description">
                        단계별 결과물
                      </h3>

                      <div className="h-[540px] w-full overflow-hidden rounded-moaft-m bg-surface-light">
                        <ResultFilePreview
                          file={selectedStep.file}
                          src={
                            selectedStep.file
                              ? undefined
                              : selectedStep.image || aiResultPlaceholder
                          }
                          alt={`${selectedStep.title} 결과물`}
                          className="h-full w-full"
                        />
                      </div>
                    </section>

                    <section className="min-w-0">
                      <h3 className="mb-3 typo-ko-body-regular text-fg-neutral-description">
                        프롬프트 및 설명
                      </h3>

                      <div className="flex flex-col gap-3">
                        {(selectedStep.promptCards ?? []).map((card) => (
                          <PromptCard
                            key={card.id}
                            type={card.type}
                            mode="view"
                            description={card.description}
                            prompt={card.prompt}
                            copyButton={record.allowCopy === true}
                            className="!max-w-[420px] w-full"
                          />
                        ))}

                        {(selectedStep.promptCards ?? []).length === 0 && (
                          <div className="rounded-moaft-m border border-border-neutral-default bg-surface-light p-moaft-padding-l typo-ko-label-2-regular text-fg-neutral-description">
                            등록된 프롬프트나 설명이 없어요.
                          </div>
                        )}
                      </div>
                    </section>
                  </div>
                </>
              ) : (
                <p className="typo-ko-body-regular text-fg-neutral-description">
                  확인할 단계가 없어요.
                </p>
              )}
            </div>
          </section>
        </main>
      ) : (
        <main className="flex min-h-0 flex-1 items-center justify-center">
          <div className="flex w-[297px] flex-col items-center text-center">
            <div className="flex size-[42px] items-center justify-center rounded-full bg-surface-light">
              <img
                src={iconViewOff}
                alt=""
                aria-hidden="true"
                className="size-6"
              />
            </div>

            <div className="mt-6 flex flex-col gap-2">
              <p className="typo-ko-heading-2-semibold text-fg-neutral-title">
                볼 수 없는 기록이에요
              </p>

              <p className="typo-ko-body-regular text-fg-neutral-description">
                작성자가 공개를 중단했거나 삭제한 기록이에요.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/discover")}
              className="mt-6 inline-flex h-9 w-40 items-center justify-center gap-1 rounded-moaft-s border-0 bg-fill-tertiary-assistive px-4 py-2 typo-ko-label-2-medium text-fg-neutral-title"
            >
              <span>다른 작업 둘러보기</span>
              <svg
                aria-hidden="true"
                className="size-5 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
              >
                <path
                  d="M9 4L16.6519 11.6519C16.8441 11.8441 16.8441 12.1559 16.6519 12.3481L9 20"
                  stroke="#212227"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </main>
      )}
    </div>
  );
}