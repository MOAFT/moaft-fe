import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import Sidebar from "../../components/layout/Sidebar";
import StepListItem from "../../components/record/StepListItem";
import SumBox from "../../components/record/SumBox";
import PromptHeader from "../../components/record/PromptHeader";
import PromptCard from "../../components/record/cards/PromptCard";
import ResultFilePreview from "../../components/record/ResultFilePreview";
import TagChip from "../../components/ui/TagChip";
import IconButton from "../../components/ui/IconButton";
import TextButton from "../../components/ui/TextButton";
import iconLock from "../../assets/icons/IconLock.svg";

import type {
  ProcessRecordReviewState,
  ProcessStep,
  PromptCardData,
  RecordInfo,
} from "../../types/recordCreation";
import { getRecordDraft } from "../../utils/recordDraftDB";

import masterSymbol from "../../assets/icons/MasterSymbol.svg";
import iconBack from "../../assets/icons/IconBack.svg";
import iconBookmark from "../../assets/icons/IconBookmark.svg";
import iconShare from "../../assets/icons/IconShare.svg";
import iconMenu from "../../assets/icons/IconMenu.svg";
import aiResultPlaceholder from "../../assets/records/ai-result-placeholder.png";
import { ROUTES } from "../../routes";

type ViewStep = ProcessStep & {
  image?: string;
  file?: File;
  promptCards?: PromptCardData[];
  isFinal?: boolean;
};

type RecordViewState = ProcessRecordReviewState & {
  draftId?: string;
  draftTitle?: string;
  title: string;
  type: string;
  category: string;
  hashtags: string[];
  steps: ViewStep[];
  recordInfo?: RecordInfo;
  isPublic?: boolean;
  allowCopy?: boolean;
};

type StoredRecordData = Partial<RecordViewState> & {
  draftTitle?: string;
  updatedAt?: string;
  reviewState?: Partial<ProcessRecordReviewState> & {
    steps?: ViewStep[];
    draftTitle?: string;
  };
  settingsState?: Partial<RecordViewState>;
};

// 공개 기록을 열었을 때 단계 목록의 첫 선택 항목을 정함
function getInitialStepId(steps: ViewStep[]) {
  const processSteps = steps.filter((step) => !step.isFinal);

  return processSteps[0]?.id ?? steps[0]?.id ?? "";
}

// 저장 시각을 화면에 표시할 날짜 문구로 바꿈
function getDateLabel(updatedAt?: string) {
  if (!updatedAt)
    return new Date().toISOString().slice(0, 10).replaceAll("-", ".");

  const date = new Date(updatedAt);
  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString().slice(0, 10).replaceAll("-", ".");
  }

  return date.toISOString().slice(0, 10).replaceAll("-", ".");
}

export default function ProcessRecordViewPage() {
  const { recordId = "" } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const routeState = location.state as
    | (Partial<RecordViewState> & { from?: string })
    | null;

  const [record, setRecord] = useState<RecordViewState | null>(
    routeState?.title && Array.isArray(routeState.steps)
      ? (routeState as RecordViewState)
      : null,
  );
  const [updatedAt, setUpdatedAt] = useState("");
  const [selectedStepId, setSelectedStepId] = useState(() =>
    routeState?.steps ? getInitialStepId(routeState.steps) : "",
  );
  const [showFinalResult, setShowFinalResult] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState("");
  const [isLoading, setIsLoading] = useState(!record);
  const [loadError, setLoadError] = useState("");

  // 주소로 받은 기록 ID와 화면 이동 중 전달받은 기록 정보
  // 기록 상세 정보 불러오기: 현재는 브라우저 저장소에서 읽음
  // 서버 기록 조회 기능 연결 후에는 이곳에서 주소의 기록 ID로 내용을 요청
  useEffect(() => {
    if (record) {
      setIsLoading(false);
      return;
    }

    if (!recordId) {
      setIsLoading(false);
      setLoadError("기록 정보를 불러오지 못했어요.");
      return;
    }

    let cancelled = false;

    getRecordDraft<StoredRecordData>(recordId)
      .then((saved) => {
        if (cancelled) return;

        const data = saved?.data;
        const settings = data?.settingsState ?? data;
        const review = data?.reviewState;

        const steps =
          (Array.isArray(settings?.steps) && settings.steps.length > 0
            ? settings.steps
            : review?.steps) ?? [];

        if (!data || !Array.isArray(steps)) {
          setLoadError("기록 정보를 불러오지 못했어요.");
          return;
        }

        const nextRecord: RecordViewState = {
          draftId: recordId,
          title:
            settings?.title ??
            settings?.draftTitle ??
            review?.draftTitle ??
            "제목 없는 기록",
          type: settings?.type ?? "",
          category: settings?.category ?? "",
          hashtags: settings?.hashtags ?? [],
          steps: steps as ViewStep[],
          recordInfo:
            settings?.recordInfo ?? review?.recordInfo ?? data.recordInfo,
          processSteps: review?.processSteps ?? data.processSteps,
          selectedResultsByStep:
            review?.selectedResultsByStep ?? data.selectedResultsByStep,
          stepOrder: review?.stepOrder ?? data.stepOrder,
          isPublic: settings?.isPublic ?? data.isPublic ?? true,
          allowCopy: settings?.allowCopy ?? data.allowCopy ?? false,
        };

        setRecord(nextRecord);
        setSelectedStepId(getInitialStepId(nextRecord.steps));
        setUpdatedAt(saved.updatedAt);
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("기록 정보를 불러오지 못했어요.", error);
        setLoadError("기록 정보를 불러오지 못했어요.");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [record, recordId]);

  // 최종 결과물과 제작 단계 미리보기 데이터
  const processSteps = useMemo(
    () => record?.steps.filter((step) => !step.isFinal) ?? [],
    [record?.steps],
  );

  const finalStep = record?.steps.find((step) => step.isFinal);
  const finalFile = finalStep?.file ?? record?.recordInfo?.finalResultFile;

  const [finalThumbnailSrc, setFinalThumbnailSrc] = useState("");

  useEffect(() => {
    if (!finalFile) {
      setFinalThumbnailSrc(finalStep?.image ?? "");
      return;
    }

    const objectUrl = URL.createObjectURL(finalFile);
    setFinalThumbnailSrc(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [finalFile, finalStep?.image]);

  // 선택된 단계와 기록에 포함된 사용 도구 목록
  const selectedStep = processSteps.find((step) => step.id === selectedStepId);

  const tools = useMemo(
    () =>
      Array.from(
        new Set(record?.steps.flatMap((step) => step.tool ?? []) ?? []),
      ),
    [record?.steps],
  );

  // 이전 화면 이동과 공개 링크 복사
  const handleBack = () => {
    if (routeState?.from === "creation") {
      navigate("/library");
      return;
    }

    if (window.history.length > 1) {
      navigate(-1);
      return;
    }

    navigate("/library");
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedMessage("공유 링크를 복사했어요.");
    } catch {
      setCopiedMessage("링크를 복사하지 못했어요.");
    }

    setIsMoreMenuOpen(false);
    window.setTimeout(() => setCopiedMessage(""), 2000);
  };

  if (isLoading) {
    return (
      <main className="p-moaft-padding-xl">
        <p className="typo-ko-body-regular text-fg-neutral-description">
          기록을 불러오는 중이에요.
        </p>
      </main>
    );
  }

  if (!record || loadError) {
    return (
      <main className="p-moaft-padding-xl">
        <p className="typo-ko-body-regular text-fg-neutral-description">
          {loadError || "기록 정보를 불러오지 못했어요."}
        </p>
        <TextButton
          label="보관함으로 돌아가기"
          onClick={() => navigate("/library")}
        />
      </main>
    );
  }

  const recordDate = getDateLabel(updatedAt);
  const resultText = record.recordInfo?.finalResultText;
  const resultUrl = record.recordInfo?.finalResultUrl;

  return (
    <div className="flex h-dvh overflow-hidden bg-fill-tertiary-assistive">
      <Sidebar profileSrc={masterSymbol} className="!w-[84px]" />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="z-40 flex h-[84px] shrink-0 items-center justify-between border-b border-border-neutral-weak bg-surface-light px-moaft-padding-xl">
          <div className="flex min-w-0 items-center gap-moaft-gap-s">
            <IconButton
              icon={<img src={iconBack} alt="" />}
              ariaLabel="이전 화면"
              onClick={handleBack}
              size="L"
            />

            <h1 className="max-w-[70vw] truncate typo-ko-heading-2-bold text-fg-neutral-title">
              {record.title}
            </h1>

            {record.isPublic === false && (
              <img src={iconLock} alt="비공개 기록" className="shrink-0" />
            )}
          </div>

          {/* 북마크 수는 디자인 예시 값이며, 서버 연결 후 실제 수로 교체합니다. */}
          <div className="flex shrink-0 items-center gap-moaft-gap-m">
            <div
              aria-label="북마크 23개"
              className="flex items-center gap-moaft-gap-xs typo-ko-label-2-medium text-fg-neutral-title"
            >
              <img
                src={iconBookmark}
                alt=""
                aria-hidden="true"
                className="-mr-3 h-6 w-11 shrink-0"
              />
              <span>23</span>
            </div>

            <button
              type="button"
              aria-label="공유 링크 복사"
              onClick={handleCopyLink}
              className="ml-[5px] flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent p-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-500"
            >
              <img
                src={iconShare}
                alt=""
                aria-hidden="true"
                className="h-6 w-11 shrink-0"
              />
            </button>

            <div className="relative">
              <button
                type="button"
                aria-label="기록 메뉴"
                aria-expanded={isMoreMenuOpen}
                onClick={() => setIsMoreMenuOpen((open) => !open)}
                className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent p-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-500"
              >
                <img
                  src={iconMenu}
                  alt=""
                  aria-hidden="true"
                  className="h-6 w-[34px] shrink-0"
                />
              </button>

              {isMoreMenuOpen && (
                <div className="absolute right-0 top-12 z-50 w-48 rounded-moaft-m border border-border-neutral-weak bg-surface-light p-moaft-padding-s shadow-lg">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="w-full rounded-moaft-s px-moaft-padding-m py-moaft-padding-s text-left typo-ko-label-2-regular text-fg-neutral-title hover:bg-fill-state-hover"
                  >
                    공유 링크 복사
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      navigate(ROUTES.process.recordEdit(recordId), { state: record });
                    }}
                    className="w-full rounded-moaft-s px-moaft-padding-m py-moaft-padding-s text-left typo-ko-label-2-regular text-fg-neutral-title hover:bg-fill-state-hover"
                  >
                    기록 수정
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex min-h-0 flex-1">
          <aside
            onWheel={(event) => {
              event.preventDefault();
              event.currentTarget.scrollBy({
                top: event.deltaY,
                behavior: "auto",
              });
            }}
            className="min-h-0 w-[400px] shrink-0 overflow-y-auto bg-surface-light"
          >
            <div className="px-6 pb-8 pt-8">
              <div className="flex flex-wrap items-center gap-moaft-gap-xs">
                <span className="rounded-moaft-full bg-fill-tertiary-default px-moaft-padding-s py-moaft-padding-xs typo-ko-caption-medium text-fg-neutral-inverse">
                  {record.recordInfo?.method === "manual"
                    ? "Manual"
                    : "Progress"}
                </span>
                <span className="rounded-moaft-full bg-fill-tertiary-assistive px-moaft-padding-s py-moaft-padding-xs typo-ko-caption-medium text-fg-neutral-title">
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
                  />
                ))}
              </div>

              <SumBox
                className="mt-6"
                category={record.category || "세부 카테고리"}
                tools={tools}
                authorId="유저 아이디"
                authorAvatar={masterSymbol}
                authorFallbackSrc={masterSymbol}
                date={recordDate}
              />

              <section className="mt-9">
                <div className="mb-6 flex items-center justify-between">
                  <div className="flex items-center gap-moaft-gap-xs">
                    <h3 className="typo-ko-heading-2-semibold text-fg-neutral-title">
                      단계 확인
                    </h3>
                    <span
                      aria-label="단계 목록 안내"
                      title="기록된 제작 단계를 확인할 수 있어요."
                      className="typo-ko-body-medium text-fg-neutral-description"
                    >
                      ⓘ
                    </span>
                  </div>
                  <span className="typo-ko-label-2-regular text-fg-neutral-description">
                    {processSteps.length}개
                  </span>
                </div>

                <div className="flex flex-col gap-2">
                  <StepListItem
                    title="최종 결과물"
                    description={tools.join(", ") || "사용 도구"}
                    final
                    active={showFinalResult}
                    showNumber={false}
                    badge={false}
                    showCheckmark={false}
                    handle={false}
                    trailingAction={false}
                    thumbnailSrc={finalThumbnailSrc || aiResultPlaceholder}
                    onClick={() => setShowFinalResult(true)}
                  />

                  {processSteps.map((step, index) => (
                    <StepListItem
                      key={step.id}
                      title={step.title}
                      description={step.tool.join(", ") || "사용 도구"}
                      stepNumber={index + 1}
                      active={!showFinalResult && selectedStepId === step.id}
                      showCheckmark={false}
                      badge={false}
                      handle={false}
                      trailingAction={false}
                      onClick={() => {
                        setSelectedStepId(step.id);
                        setShowFinalResult(false);
                      }}
                    />
                  ))}
                </div>
              </section>
            </div>
          </aside>

          <section
            onWheel={(event) => {
              event.preventDefault();
              event.currentTarget.scrollBy({
                top: event.deltaY,
                behavior: "auto",
              });
            }}
            className="min-h-0 min-w-0 flex-1 overflow-y-auto bg-fill-tertiary-assistive"
          >
            <div className="mx-auto w-full max-w-[956px] px-8 pb-8 pt-[60px]">
              {showFinalResult ? (
                <>
                  <div className="flex min-h-[60px] items-center justify-between rounded-moaft-m bg-surface-light px-moaft-padding-l">
                    <h2 className="typo-ko-heading-2-semibold text-fg-neutral-title">
                      최종 결과물
                    </h2>
                    <TextButton
                      label="최종 결과물 닫기"
                      underline={false}
                      onClick={() => setShowFinalResult(false)}
                    />
                  </div>

                  <section className="mt-10">
                    <h3 className="mb-3 typo-ko-label-1-regular text-fg-neutral-description">
                      최종 결과물
                    </h3>

                    <div className="h-[540px] w-full overflow-hidden rounded-moaft-m bg-surface-light">
                      {resultText ? (
                        <pre className="size-full overflow-auto whitespace-pre-wrap p-moaft-padding-l typo-ko-body-regular text-fg-neutral-title">
                          {resultText}
                        </pre>
                      ) : resultUrl ? (
                        <a
                          href={resultUrl}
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
                    stepNumber={
                      processSteps.findIndex(
                        (step) => step.id === selectedStep.id,
                      ) + 1
                    }
                    models={selectedStep.tool}
                  />

                  <div className="mt-10 grid grid-cols-[448px_420px] gap-6">
                    <section className="min-w-0">
                      <h3 className="typo-ko-body-regular text-fg-neutral-description">
                        {selectedStep.isFinal ? "최종 결과물" : "단계별 결과물"}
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
                      <h3 className="mb-3 typo-ko-label-1-regular text-fg-neutral-description">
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
      </div>

      {copiedMessage && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-moaft-m bg-gray-700 px-4 py-3 typo-ko-label-2-medium text-fg-neutral-inverse"
        >
          {copiedMessage}
        </div>
      )}
    </div>
  );
}
