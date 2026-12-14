import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { DragDropProvider, DragOverlay } from "@dnd-kit/react";
import { isSortable, useSortable } from "@dnd-kit/react/sortable";
import type { Ref } from "react";

import Header from "../../components/layout/Header";
import PromptHeader from "../../components/common/PromptHeader";
import Sidebar from "../../components/layout/Sidebar";
import PromptCard from "../../components/common/PromptCard";
import StepListItem from "../../components/common/StepListItem";
import ResultFilePreview from "../../components/common/ResultFilePreview";
import ActionButton from "../../components/ui/ActionButton";
import TextField from "../../components/ui/TextField";
import TextButton from "../../components/ui/TextButton";
import type {
  ProcessRecordReviewState,
  ProcessStep,
  RecordInfo,
  ReviewCandidate,
  PromptCardData,
} from "../../types/recordCreation";
import { getRecordDraft, updateRecordDraft } from "../../utils/recordDraftDB";
import { createVideoThumbnail } from "../../utils/createVideoThumbnail";

import masterSymbol from "../../assets/icons/MasterSymbol.svg";
import iconCheckRound from "../../assets/icons/IconCheckRound.svg";
import iconClose from "../../assets/icons/IconClose.svg";
import aiResultPlaceholder from "../../assets/records/ai-result-placeholder.png";

type PreviewStep = {
  id: string;
  title: string;
  tool: string;
  isFinal?: boolean;
};

type SelectedCandidateByStep = Record<string, number>;

type SavedReviewData = {
  draftTitle?: string;
  recordInfo?: RecordInfo;
  steps?: PreviewStep[];
  selectedStepId?: string;
  selectedCandidateIndex?: number;
  selectedCandidateByStep?: SelectedCandidateByStep;
  stepOrder?: string[];
};

type SavedReviewDraft = Pick<SavedReviewData, "recordInfo"> & {
  reviewState?: SavedReviewData;
};

type SavedInputDraft = {
  method?: RecordInfo["method"];
  workSummary?: string;
  aiMaterials?: RecordInfo["aiMaterials"];
  resultInputMode?: "file" | "text" | "url";
  resultText?: string;
  resultUrl?: string;
  resultFiles?: Array<{ file: File }>;
};

const INITIAL_STEP_ID = "step-1";

// 분석 결과 확인 화면: 분석에서 정리된 단계와 후보 결과를 검토
// 아래 데이터는 서버 분석 연결 전 화면을 확인하기 위한 예시
const previewSteps: PreviewStep[] = [
  {
    id: "final",
    title: "최종 결과물",
    tool: "사용 도구",
    isFinal: true,
  },
  { id: "step-1", title: "키워드 정리", tool: "사용 도구" },
  { id: "step-2", title: "시안 생성", tool: "사용 도구" },
  { id: "step-3", title: "레이아웃 조정", tool: "사용 도구" },
  { id: "step-4", title: "타이포 보정", tool: "사용 도구" },
  { id: "step-5", title: "정리", tool: "사용 도구" },
];

const createPromptCards = (
  id: string,
  description: string,
  prompt: string,
): PromptCardData[] => [
  {
    id: `${id}-prompt`,
    type: "prompt",
    description,
    prompt,
  },
  {
    id: `${id}-description`,
    type: "description-only",
    description,
  },
];

// 서버 분석 기능을 연결하면 아래 예시 후보 대신 서버가 돌려준 후보를 사용
const reviewCandidatesByStep: Record<string, ReviewCandidate[]> = {
  "step-1": [
    {
      image: aiResultPlaceholder,
      promptCards: createPromptCards(
        "keyword-1",
        "행사 성격과 대상을 기준으로 핵심 키워드를 좁히는 단계예요.",
        "행사 포스터에 들어갈 핵심 키워드를 5개로 정리해 주세요.",
      ),
    },
    {
      image: aiResultPlaceholder,
      promptCards: createPromptCards(
        "keyword-2",
        "행사의 핵심 메시지를 중심으로 키워드를 구성한 단계예요.",
        "대학생 대상 행사 포스터에 사용할 키워드를 5개 제안해 주세요. 밝은 분위기를 유지하고 핵심 메시지도 드러나게 해 주세요.",
      ),
    },
  ],
  "step-2": [
    {
      image: aiResultPlaceholder,
      promptCards: createPromptCards(
        "concept-1",
        "정리한 키워드를 바탕으로 포스터 시안을 만든 단계예요.",
        "앞서 정리한 키워드를 활용해 대학생 행사 포스터 시안을 만들어 주세요.",
      ),
    },
    {
      image: aiResultPlaceholder,
      promptCards: createPromptCards(
        "concept-2",
        "밝고 경쾌한 분위기를 강조해 시안을 만든 단계예요.",
        "대학생 행사의 활기찬 분위기가 느껴지도록 밝은 색상과 역동적인 구성을 사용해 포스터 시안을 만들어 주세요.",
      ),
    },
  ],
  "step-3": [
    {
      image: aiResultPlaceholder,
      promptCards: createPromptCards(
        "layout-1",
        "포스터의 정보가 잘 읽히도록 요소를 배치한 단계예요.",
        "제목, 일시, 장소가 잘 보이도록 포스터 요소의 우선순위를 정해 배치해 주세요.",
      ),
    },
    {
      image: aiResultPlaceholder,
      promptCards: createPromptCards(
        "layout-2",
        "시선이 제목에서 행사 정보로 이어지도록 조정한 단계예요.",
        "제목을 가장 먼저 보이게 하고, 행사 정보와 장식 요소가 자연스럽게 이어지도록 포스터 레이아웃을 조정해 주세요.",
      ),
    },
  ],
  "step-4": [
    {
      image: aiResultPlaceholder,
      promptCards: createPromptCards(
        "typography-1",
        "포스터 분위기에 어울리도록 글꼴과 글자 크기를 보정한 단계예요.",
        "행사 제목은 굵고 눈에 띄게, 상세 정보는 읽기 쉽게 글꼴과 크기를 조정해 주세요.",
      ),
    },
    {
      image: aiResultPlaceholder,
      promptCards: createPromptCards(
        "typography-2",
        "제목과 상세 정보의 글자 대비를 조정한 단계예요.",
        "제목과 본문이 구분되도록 글자 굵기와 크기를 조정하고, 전체 포스터의 밝은 분위기를 유지해 주세요.",
      ),
    },
  ],
  "step-5": [
    {
      image: aiResultPlaceholder,
      promptCards: createPromptCards(
        "final-1",
        "전체 구성을 확인하고 포스터를 마무리한 단계예요.",
        "포스터의 문구와 요소 배치를 확인하고, 어색한 부분을 정리해 최종 결과물을 완성해 주세요.",
      ),
    },
    {
      image: aiResultPlaceholder,
      promptCards: createPromptCards(
        "final-2",
        "세부 요소를 정리해 최종 시안을 다듬은 단계예요.",
        "글자와 이미지의 간격, 색상 조화를 점검하고 대학생 행사에 어울리는 포스터로 마무리해 주세요.",
      ),
    },
  ],
};

type SortablePreviewStepProps = {
  step: PreviewStep;
  index: number;
  candidateCount: number;
  active: boolean;
  checked: boolean;
  thumbnailSrc?: string;
  onSelect: () => void;
};

function SortablePreviewStep({
  step,
  index,
  candidateCount,
  active,
  checked,
  thumbnailSrc,
  onSelect,
}: SortablePreviewStepProps) {
  const isFinal = Boolean(step.isFinal);

  const sortable = useSortable({
    id: step.id,
    index,
    disabled: isFinal,
  });

  return (
    <StepListItem
      sortableItemRef={sortable.ref as Ref<HTMLDivElement>}
      sortableHandleRef={sortable.handleRef as Ref<HTMLButtonElement>}
      className={sortable.isDragging ? "opacity-40" : ""}
      title={step.title}
      description={step.tool}
      final={isFinal}
      active={!isFinal && active}
      stepNumber={index}
      badge={!isFinal}
      badgeLabel={`후보 ${candidateCount}개`}
      showCheckmark={!isFinal}
      checked={checked}
      handle={!isFinal}
      thumbnailSrc={isFinal ? thumbnailSrc : undefined}
      onClick={onSelect}
    />
  );
}

export default function AIAnalysisResultPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const routeState = location.state as
    | (ProcessRecordReviewState & { draftId?: string })
    | null;

  // 앞 화면에서 전달한 최종 결과물과 임시저장 ID
  const [recordInfo, setRecordInfo] = useState(routeState?.recordInfo);
  const [draftId] = useState(
    () =>
      routeState?.draftId ??
      sessionStorage.getItem("moaft-active-record-draft-id") ??
      crypto.randomUUID(),
  );

  useEffect(() => {
    sessionStorage.setItem("moaft-active-record-draft-id", draftId);
  }, [draftId]);
  // 이미지·동영상 미리보기 주소를 만들고 화면을 떠날 때 정리
  const finalResultFile = recordInfo?.finalResultFile;
  const finalResultText = recordInfo?.finalResultText;
  const finalResultUrl = recordInfo?.finalResultUrl;
  const [finalResultThumbnailSrc, setFinalResultThumbnailSrc] = useState("");

  useEffect(() => {
    let cancelled = false;
    let thumbnailUrl = "";

    const loadThumbnail = async () => {
      if (!finalResultFile) {
        setFinalResultThumbnailSrc("");
        return;
      }

      let previewSrc = aiResultPlaceholder;

      if (finalResultFile.type.startsWith("image/")) {
        previewSrc = URL.createObjectURL(finalResultFile);
        thumbnailUrl = previewSrc;
      } else if (finalResultFile.type.startsWith("video/")) {
        previewSrc = await createVideoThumbnail(finalResultFile, aiResultPlaceholder);

        if (previewSrc !== aiResultPlaceholder) {
          thumbnailUrl = previewSrc;
        }
      }

      if (cancelled) {
        if (thumbnailUrl) URL.revokeObjectURL(thumbnailUrl);
        return;
      }

      setFinalResultThumbnailSrc(previewSrc);
    };

    void loadThumbnail();

    return () => {
      cancelled = true;
      if (thumbnailUrl) URL.revokeObjectURL(thumbnailUrl);
    };
  }, [finalResultFile]);

  // 단계 순서, 후보 선택, 모달과 저장 상태
  const [steps, setSteps] = useState<PreviewStep[]>(() => [...previewSteps]);
  const [selectedStepId, setSelectedStepId] = useState(INITIAL_STEP_ID);
  const [selectedCandidateIndex, setSelectedCandidateIndex] = useState(0);
  const [selectedCandidateByStep, setSelectedCandidateByStep] =
    useState<SelectedCandidateByStep>({});
  const [activeStepId, setActiveStepId] = useState<string | null>(null);
  const [isImagePreviewOpen, setIsImagePreviewOpen] = useState(false);
  const [isDraftSaveOpen, setIsDraftSaveOpen] = useState(false);
  const [draftTitle, setDraftTitle] = useState("");
  const [isExitDialogOpen, setIsExitDialogOpen] = useState(false);
  const [shouldLeaveAfterSave, setShouldLeaveAfterSave] = useState(false);
  const [pendingDestination, setPendingDestination] = useState<string | null>(
    null,
  );
  const [saveStatus, setSaveStatus] = useState<"saving" | "saved" | null>(null);
  const [savedAtText, setSavedAtText] = useState("");
  const [isDraftReady, setIsDraftReady] = useState(false);
  const [draftLoadFailed, setDraftLoadFailed] = useState(false);
  const [draftLoadAttempt, setDraftLoadAttempt] = useState(0);
  const savedReview = useRef<SavedReviewData | undefined>(undefined);
  const pendingReviewWrites = useRef(0);

  // 분석 검토 내용 저장: 선택한 후보와 단계 순서를 임시저장 데이터에 반영
  const persistReview = useCallback(
    async (title: string) => {
      const previous = savedReview.current;
      if (
        pendingReviewWrites.current === 0 &&
        previous?.draftTitle === title &&
        previous.recordInfo === recordInfo &&
        previous.steps === steps &&
        previous.selectedStepId === selectedStepId &&
        previous.selectedCandidateIndex === selectedCandidateIndex &&
        previous.selectedCandidateByStep === selectedCandidateByStep
      ) {
        return;
      }

      const reviewState = {
        draftTitle: title,
        recordInfo,
        steps,
        selectedStepId,
        selectedCandidateIndex,
        selectedCandidateByStep,
        stepOrder: steps.map((step) => step.id),
      };
      pendingReviewWrites.current += 1;
      try {
        await updateRecordDraft(draftId, (current) => ({
          ...current,
          reviewState,
        }));
        savedReview.current = reviewState;
      } finally {
        pendingReviewWrites.current -= 1;
      }
    },
    [
      draftId,
      recordInfo,
      steps,
      selectedStepId,
      selectedCandidateIndex,
      selectedCandidateByStep,
    ],
  );

  // 분석 검토 내용 복원: 지금은 브라우저 내부 저장소에서 후보 선택과 순서를 읽음
  // 서버 임시저장 기능을 연결하면 이 지점에서 저장 ID로 검토 내용을 불러옴
  useEffect(() => {
    let cancelled = false;

    getRecordDraft<SavedReviewDraft & { inputState?: SavedInputDraft }>(draftId)
      .then((saved) => {
        if (cancelled) return;

        const data = saved?.data.reviewState;
        const inputState = saved?.data.inputState;
        const inputFile = inputState?.resultFiles?.[0]?.file;
        const inputMode = inputState?.resultInputMode ?? "file";

        const fileType = inputFile
          ? inputFile.type.startsWith("image/")
            ? "이미지"
            : inputFile.type.startsWith("video/")
              ? "영상"
              : "파일"
          : "";

        const inputRecordInfo: RecordInfo | undefined = inputState
          ? {
              method: inputState.method,
              workSummary: inputState.workSummary,
              aiMaterials: inputState.aiMaterials,
              type:
                inputMode === "text"
                  ? "텍스트"
                  : inputMode === "url"
                    ? "결과물 링크"
                    : fileType,
              finalResultFile: inputMode === "file" ? inputFile : undefined,
              finalResultText:
                inputMode === "text" ? inputState.resultText : undefined,
              finalResultUrl:
                inputMode === "url" ? inputState.resultUrl : undefined,
            }
          : undefined;

        const restoredRecordInfo =
          data?.recordInfo ??
          saved?.data.recordInfo ??
          routeState?.recordInfo ??
          inputRecordInfo;

        setRecordInfo(restoredRecordInfo);

        if (
          !data ||
          !Array.isArray(data.steps) ||
          typeof data.selectedStepId !== "string" ||
          typeof data.selectedCandidateIndex !== "number" ||
          !data.selectedCandidateByStep ||
          typeof data.selectedCandidateByStep !== "object"
        ) {
          return;
        }

        const savedSteps = data.steps;
        const stepOrder = data.stepOrder ?? savedSteps.map((step) => step.id);
        const orderedSteps = stepOrder
          .map((id) => savedSteps.find((step) => step.id === id))
          .filter((step): step is PreviewStep => Boolean(step));

        const restoredSteps =
          orderedSteps.length > 0 ? orderedSteps : savedSteps;
        const restoredTitle = data.draftTitle ?? "";
        savedReview.current = {
          ...data,
          draftTitle: restoredTitle,
          steps: restoredSteps,
          recordInfo: restoredRecordInfo,
        };
        setSteps(restoredSteps);
        setSelectedStepId(data.selectedStepId);
        setSelectedCandidateIndex(data.selectedCandidateIndex);
        setSelectedCandidateByStep(data.selectedCandidateByStep);
        setDraftTitle(restoredTitle);
      })
      .then(() => {
        if (!cancelled) setIsDraftReady(true);
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("임시저장을 불러오지 못했어요.", error);
        setDraftLoadFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [draftId, draftLoadAttempt, routeState]);

  // 분석 검토 내용 자동저장: 입력이 멈춘 뒤 2초 후 브라우저 저장소에 기록
  // 서버 임시저장 기능 연결 시 같은 저장 시점을 서버 요청으로 바꿈
  // 마지막 입력 후 2초 뒤 후보 선택과 단계 순서를 자동 저장
  useEffect(() => {
    if (!isDraftReady || isExitDialogOpen || isDraftSaveOpen) return;

    const timeoutId = window.setTimeout(async () => {
      setSaveStatus("saving");

      try {
        await persistReview(draftTitle.trim());

        setSaveStatus("saved");
        setSavedAtText("마지막 저장: 방금");
      } catch (error) {
        console.error("자동저장에 실패했어요.", error);
        setSaveStatus(null);
        setSavedAtText("");
      }
    }, 2000);

    return () => window.clearTimeout(timeoutId);
  }, [
    isDraftReady,
    isExitDialogOpen,
    isDraftSaveOpen,
    draftTitle,
    persistReview,
  ]);

  // ===== 선택된 단계·후보 계산 =====
  // 현재 화면에 표시할 단계와 후보
  const selectedStep =
    steps.find((step) => step.id === selectedStepId) ?? previewSteps[1];
  const stepCandidates = reviewCandidatesByStep[selectedStepId] ?? [];
  const selectedCandidate =
    stepCandidates[selectedCandidateIndex] ?? stepCandidates[0] ?? null;
  const activeStep = steps.find((step) => step.id === activeStepId) ?? null;

  // 화면에 표시하거나 다음 화면으로 전달할 계산값
  const processSteps: ProcessStep[] = steps
    .filter((step) => !step.isFinal)
    .map((step) => ({ ...step, tool: step.tool ? [step.tool] : [] }));
  const confirmedStepCount = processSteps.filter(
    (step) => selectedCandidateByStep[step.id] !== undefined,
  ).length;
  const selectedCandidateForEditIndex =
    selectedCandidateByStep[selectedStepId] ?? null;

  const selectedResultsByStep: Record<string, ReviewCandidate> =
    Object.fromEntries(
      processSteps.flatMap((step): [string, ReviewCandidate][] => {
        const candidateIndex = selectedCandidateByStep[step.id];
        const candidate = reviewCandidatesByStep[step.id]?.[candidateIndex];

        return candidate ? [[step.id, candidate]] : [];
      }),
    );

  // ===== 후보 선택 및 단계 순서 조작 =====
  // 선택한 단계를 바꾸면 해당 단계의 첫 번째 후보를 표시
  const handleStepSelect = (stepId: string) => {
    setSelectedStepId(stepId);
    setSelectedCandidateIndex(0);
  };

  // 현재 후보를 편집 대상으로 선택하거나 선택 해제
  const handleCandidateEditChange = (checked: boolean) => {
    setSelectedCandidateByStep((current) => {
      const updated = { ...current };

      if (checked) {
        updated[selectedStepId] = selectedCandidateIndex;
      } else {
        delete updated[selectedStepId];
      }

      return updated;
    });
  };

  // 단계 순서와 후보 선택 상태를 초기값으로 되돌림
  const handleReset = () => {
    setSelectedStepId(INITIAL_STEP_ID);
    setSelectedCandidateIndex(0);
    setSelectedCandidateByStep({});
    setSteps([...previewSteps]);
    setActiveStepId(null);
    setIsImagePreviewOpen(false);
  };

  // 기록 내용 편집 화면으로 이동하기 전에 후보 선택과 단계 순서를 저장
  // 현재는 브라우저 저장소에 기록하며, 서버 임시저장 기능 연결 시 이 부분을 교체
  const handleNext = async () => {
    if (!draftId || !isDraftReady) return;

    setSaveStatus("saving");

    try {
      await persistReview(draftTitle.trim());

      setSaveStatus("saved");
      setSavedAtText("마지막 저장: 방금");
    } catch (error) {
      console.error("편집 화면으로 이동하기 전에 저장하지 못했어요.", error);
      setSaveStatus(null);
      setSavedAtText("");
      return;
    }

    navigate("/records/new/edit", {
      state: {
        recordInfo,
        draftId,
        processSteps,
        selectedResultsByStep,
        stepOrder: processSteps.map((step) => step.id),
        returnTo: "/records/new/ai-review",
      },
    });
  };

  // 뒤로가기 또는 사이드바 이동 전에 이탈 확인 모달 열기
  const handleRequestExit = (destination?: string) => {
    setPendingDestination(destination ?? null);
    setIsExitDialogOpen(true);
  };

  // 이탈 확인 후 선택한 경로로 이동하거나 이전 화면으로 돌아가기
  const navigateAfterExit = () => {
    if (pendingDestination) {
      navigate(pendingDestination);
      return;
    }

    navigate(-1);
  };

  // 이탈 확인 모달 닫기
  const handleCloseExitDialog = () => {
    setIsExitDialogOpen(false);
    setPendingDestination(null);
  };

  // 임시저장한 뒤 이탈하도록 저장 모달 열기
  const handleSaveAndExit = () => {
    setIsExitDialogOpen(false);
    setShouldLeaveAfterSave(true);
    setIsDraftSaveOpen(true);
  };

  // 저장하지 않고 바로 이탈
  const handleLeaveWithoutSaving = () => {
    setIsExitDialogOpen(false);
    navigateAfterExit();
  };

  // 헤더의 임시저장 버튼으로 모달 열기
  const handleOpenDraftSave = () => {
    setShouldLeaveAfterSave(false);
    setPendingDestination(null);
    setIsDraftSaveOpen(true);
  };

  // 임시저장 모달 닫기
  const handleCloseDraftSave = () => {
    setIsDraftSaveOpen(false);
    setShouldLeaveAfterSave(false);
  };

  // 임시저장 버튼 동작: 현재 브라우저 저장소에 기록. 서버 임시저장 기능 연결 지점
  const handleDraftSave = async () => {
    if (!isDraftReady) return;
    const title = draftTitle.trim() || "무제";
    const shouldNavigateAfterSave = shouldLeaveAfterSave;

    if (!draftId) {
      console.error("임시저장 ID가 없습니다.");
      return;
    }
    setSaveStatus("saving");
    try {
      await persistReview(title);
    } catch (error) {
      console.error("임시저장에 실패했어요.", error);
      setSaveStatus(null);
      setSavedAtText("");
      return;
    }

    setSaveStatus("saved");
    setSavedAtText("마지막 저장: 방금");

    setDraftTitle(title);
    setIsDraftSaveOpen(false);
    setShouldLeaveAfterSave(false);

    if (shouldNavigateAfterSave) {
      navigateAfterExit();
    }
  };

  // 확대 미리보기에서 Escape 키로 닫기
  useEffect(() => {
    if (!isImagePreviewOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsImagePreviewOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isImagePreviewOpen]);

  // ===== 화면 렌더링: 단계 목록, 후보 탭, 결과물/프롬프트, 모달 =====
  return (
    <div className="flex h-dvh overflow-hidden bg-fill-tertiary-assistive">
      <Sidebar
        profileSrc={masterSymbol}
        onItemNavigate={(href) => handleRequestExit(href)}
      />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <Header
          type="record"
          breadcrumbType="step1"
          onBackClick={() =>
            handleRequestExit(
              `/records/new?draftId=${encodeURIComponent(draftId)}`,
            )
          }
          onSaveClick={handleOpenDraftSave}
          saveDisabled={!isDraftReady}
          saveStatus={saveStatus}
          savedAtText={savedAtText}
        />

        {draftLoadFailed && (
          <div className="flex items-center gap-moaft-gap-s px-moaft-padding-xl py-moaft-padding-s">
            <p role="alert">임시저장을 불러오지 못했어요.</p>
            <TextButton
              label="다시 시도"
              onClick={() => {
                setDraftLoadFailed(false);
                setDraftLoadAttempt((attempt) => attempt + 1);
              }}
            />
          </div>
        )}

        <div className="flex min-h-0 flex-1">
          <aside className="flex w-[400px] shrink-0 flex-col bg-surface-light">
            <div className="flex min-h-0 flex-1 flex-col gap-moaft-gap-xl px-moaft-padding-xl pb-moaft-padding-xxl pt-moaft-padding-xxl">
              <div className="flex flex-col gap-moaft-gap-s">
                <h2 className="typo-ko-heading-2-semibold text-fg-neutral-title">
                  AI 분석 결과
                </h2>

                <p className="typo-ko-body-regular text-fg-neutral-weak">
                  편집 화면에 가져갈 가장 적합한 결과를 선택해주세요
                </p>
              </div>

              <section className="flex min-h-0 flex-1 flex-col gap-moaft-gap-m">
                <div className="flex shrink-0 items-center justify-between">
                  <h3 className="typo-ko-label-2-regular text-fg-neutral-description">
                    제작 과정
                  </h3>
                  <p className="typo-ko-label-2-medium text-fg-accent-strong">
                    확인 완료 {confirmedStepCount}/{processSteps.length}개
                  </p>
                </div>

                <DragDropProvider
                  // 순서가 바뀌면 정렬 컨텍스트를 새 순서로 다시 구성
                  key={steps.map((step) => step.id).join("-")}
                  onDragStart={(event) => {
                    const source = event.operation.source;
                    if (!source) return;

                    setActiveStepId(String(source.id));
                  }}
                  onDragEnd={(event) => {
                    setActiveStepId(null);

                    if (event.canceled) return;

                    const { source } = event.operation;
                    if (!isSortable(source)) return;

                    const { initialIndex, index } = source;

                    // 최종 결과물 단계는 이동할 수 없음
                    if (
                      initialIndex === index ||
                      initialIndex === 0 ||
                      index === 0
                    ) {
                      return;
                    }

                    setSteps((currentSteps) => {
                      const movedStep = currentSteps[initialIndex];

                      if (!movedStep) return currentSteps;

                      // 원본 배열을 변경하지 않고 이동된 순서의 새 배열 생성
                      const remainingSteps = currentSteps.filter(
                        (_, stepIndex) => stepIndex !== initialIndex,
                      );

                      return [
                        ...remainingSteps.slice(0, index),
                        movedStep,
                        ...remainingSteps.slice(index),
                      ];
                    });
                  }}
                >
                  <div
                    className="step-list-scroll flex min-h-0 flex-1 flex-col gap-moaft-gap-s overflow-y-auto overscroll-y-contain"
                    onWheel={(event) => {
                      event.currentTarget.scrollBy({
                        top: event.deltaY,
                        behavior: "auto",
                      });
                      event.stopPropagation();
                    }}
                  >
                    {steps.map((step, index) => (
                      <SortablePreviewStep
                        key={step.id}
                        step={step}
                        index={index}
                        candidateCount={
                          reviewCandidatesByStep[step.id]?.length ?? 0
                        }
                        active={selectedStepId === step.id}
                        checked={selectedCandidateByStep[step.id] !== undefined}
                        thumbnailSrc={
                          step.isFinal ? finalResultThumbnailSrc : undefined
                        }
                        onSelect={() => handleStepSelect(step.id)}
                      />
                    ))}
                  </div>

                  <DragOverlay
                    dropAnimation={{ duration: 180, easing: "ease-out" }}
                  >
                    {activeStep ? (
                      <StepListItem
                        className="w-[352px] shadow-lg"
                        title={activeStep.title}
                        description={activeStep.tool}
                        active={selectedStepId === activeStep.id}
                        stepNumber={steps.findIndex(
                          (step) => step.id === activeStep.id,
                        )}
                        badge
                        badgeLabel={`후보 ${
                          reviewCandidatesByStep[activeStep.id]?.length ?? 0
                        }개`}
                        showCheckmark
                        checked={
                          selectedCandidateByStep[activeStep.id] !== undefined
                        }
                        handle={false}
                      />
                    ) : null}
                  </DragOverlay>
                </DragDropProvider>
              </section>
            </div>

            <div className="flex gap-moaft-gap-s bg-surface-light px-moaft-padding-xl pb-moaft-padding-xxl pt-moaft-padding-m">
              <ActionButton
                label="초기화"
                variant="tertiary"
                fullWidth
                onClick={handleReset}
              />

              <ActionButton
                label="다음"
                variant="primary"
                fullWidth
                disabled={!isDraftReady}
                onClick={handleNext}
              />
            </div>
          </aside>

          <main
            className="min-h-0 min-w-0 flex-1 overflow-y-auto bg-fill-tertiary-assistive px-moaft-padding-xxl py-moaft-padding-xl"
            onWheel={(event) => {
              event.currentTarget.scrollBy({
                top: event.deltaY,
                behavior: "auto",
              });
            }}
          >
            {/* 선택한 단계의 후보 탭 */}
            <div className="flex h-[46px] items-center gap-moaft-gap-s">
              {Array.from(
                { length: stepCandidates.length },
                (_, index) => index,
              ).map((index) => {
                const isSelected = selectedCandidateIndex === index;

                return (
                  <button
                    key={index}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedCandidateIndex(index)}
                    className={`flex h-[46px] items-center gap-moaft-gap-xs border-0 border-b-2 bg-transparent px-moaft-padding-s typo-ko-heading-2-semibold ${
                      isSelected
                        ? "border-border-primary-default text-fg-neutral-title"
                        : "border-transparent text-fg-neutral-weak"
                    }`}
                  >
                    후보{String(index + 1).padStart(2, "0")}
                    {selectedCandidateForEditIndex === index && (
                      <img
                        src={iconCheckRound}
                        alt="선택됨"
                        className="size-6"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* 후보가 있을 때만 후보 정보와 결과물 표시 */}
            {selectedStep.isFinal ? (
              <div className="mt-moaft-gap-xl grid grid-cols-[minmax(0,1fr)_420px] items-start gap-moaft-gap-l">
                <section className="flex h-[576px] min-w-0 flex-col gap-moaft-gap-m">
                  <h3 className="typo-ko-body-regular text-fg-neutral-description">
                    {selectedStep.isFinal ? "최종 결과물" : "단계별 결과물"}
                  </h3>

                  {finalResultFile ? (
                    <ResultFilePreview
                      file={finalResultFile}
                      alt="최종 결과물 미리보기"
                      className="h-[540px]"
                    />
                  ) : finalResultText?.trim() ? (
                    <div className="h-[540px] overflow-auto whitespace-pre-wrap break-words rounded-moaft-m bg-surface-light p-moaft-padding-l typo-ko-body-regular text-fg-neutral-title">
                      {finalResultText}
                    </div>
                  ) : finalResultUrl?.trim() ? (
                    <div className="flex h-[540px] items-center justify-center rounded-moaft-m bg-surface-light p-moaft-padding-l">
                      <a
                        href={finalResultUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="break-all typo-ko-body-medium text-fg-accent-strong underline"
                      >
                        {finalResultUrl}
                      </a>
                    </div>
                  ) : (
                    <div className="flex h-[540px] items-center justify-center rounded-moaft-m bg-surface-light">
                      <p className="typo-ko-body-regular text-fg-neutral-description">
                        등록된 최종 결과물이 없어요.
                      </p>
                    </div>
                  )}
                </section>

                <section className="flex w-[420px] flex-col gap-moaft-gap-m">
                  <h3 className="typo-ko-body-regular text-fg-neutral-description">
                    AI 정리 자료
                  </h3>

                  {recordInfo?.aiMaterials?.length ? (
                    <div className="flex flex-col gap-moaft-gap-m">
                      {recordInfo.aiMaterials.map((material) => (
                        <div
                          key={material.id}
                          className="rounded-moaft-m bg-surface-light p-moaft-padding-m"
                        >
                          <p className="mb-moaft-gap-xs typo-ko-caption-medium text-fg-neutral-description">
                            {material.type === "image"
                              ? "파일"
                              : material.type === "link"
                                ? "링크"
                                : "텍스트"}
                          </p>

                          <p className="break-all whitespace-pre-wrap typo-ko-body-regular text-fg-neutral-title">
                            {material.value}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-moaft-m bg-surface-light p-moaft-padding-m">
                      <p className="typo-ko-label-2-regular text-fg-neutral-description">
                        최종 결과물은 처음 입력한 내용을 보여줘요.
                      </p>
                    </div>
                  )}
                </section>
              </div>
            ) : selectedCandidate ? (
              <>
                <div className="mt-moaft-gap-l">
                  <PromptHeader
                    mode="edit"
                    titleValue={selectedStep.title}
                    models={["chatGpt", "Claude"]}
                    checked={
                      selectedCandidateForEditIndex === selectedCandidateIndex
                    }
                    onCheckedChange={handleCandidateEditChange}
                  />
                </div>

                <div className="mt-moaft-gap-xl grid grid-cols-[minmax(0,1fr)_420px] items-start gap-moaft-gap-l">
                  <section className="flex h-[576px] min-w-0 flex-col gap-moaft-gap-m">
                    <h3 className="typo-ko-body-regular text-fg-neutral-description">
                      단계별 결과물
                    </h3>

                    <ResultFilePreview
                      src={selectedCandidate.image}
                      alt={`${selectedStep.title} 결과물 미리보기`}
                      onImageClick={() => setIsImagePreviewOpen(true)}
                      className="h-[540px]"
                    />
                  </section>

                  <section className="flex w-[420px] flex-col gap-moaft-gap-m">
                    <h3 className="typo-ko-body-regular text-fg-neutral-description">
                      프롬프트 및 설명
                    </h3>

                    <div className="flex w-full flex-col gap-moaft-gap-m">
                      {selectedCandidate.promptCards.map((card) => (
                        <PromptCard
                          key={`${selectedCandidateIndex}-${card.id}`}
                          type={card.type}
                          description={card.description}
                          prompt={card.prompt}
                          copyButton={false}
                          className="w-full max-w-none"
                        />
                      ))}
                    </div>
                  </section>
                </div>
              </>
            ) : (
              <div className="mt-moaft-gap-l flex min-h-[300px] items-center justify-center rounded-moaft-m bg-surface-light">
                <p className="typo-ko-body-regular text-fg-neutral-description">
                  이 단계에는 확인할 분석 결과가 없어요.
                </p>
              </div>
            )}

            {/* 결과물 확대 미리보기 */}
            {isImagePreviewOpen && selectedCandidate && (
              <div
                role="dialog"
                aria-modal="true"
                aria-label="결과물 미리보기"
                onClick={() => setIsImagePreviewOpen(false)}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-8"
              >
                <div
                  className="relative flex max-h-full max-w-full items-center justify-center"
                  onClick={(event) => event.stopPropagation()}
                >
                  <button
                    type="button"
                    aria-label="미리보기 닫기"
                    onClick={() => setIsImagePreviewOpen(false)}
                    className="absolute -right-12 -top-12 flex size-10 items-center justify-center rounded-full bg-surface-light"
                  >
                    <img
                      src={iconClose}
                      alt=""
                      aria-hidden="true"
                      className="size-6"
                    />
                  </button>

                  <img
                    src={selectedCandidate.image}
                    alt={`${selectedStep.title} 결과물 확대 보기`}
                    className="max-h-[85vh] max-w-[85vw] rounded-moaft-m object-contain"
                  />
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* 이탈 확인 모달 */}
      {isExitDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="exit-dialog-title"
            className="w-full max-w-[568px] rounded-moaft-m bg-surface-light p-moaft-padding-xl"
          >
            <div className="mb-moaft-gap-s flex items-center justify-between">
              <h2
                id="exit-dialog-title"
                className="typo-ko-heading-2-semibold text-fg-neutral-title"
              >
                작성 중인 내용을 임시저장할까요?
              </h2>

              <button
                type="button"
                aria-label="닫기"
                onClick={handleCloseExitDialog}
                className="flex size-6 shrink-0 items-center justify-center"
              >
                <img
                  src={iconClose}
                  alt=""
                  aria-hidden="true"
                  className="size-6"
                />
              </button>
            </div>

            <p className="mb-moaft-gap-l typo-ko-body-regular text-fg-neutral-description">
              저장하지 않고 나가면 작성 중인 내용이 사라져요.
            </p>

            <ActionButton
              label="임시저장하고 나가기"
              size="M"
              fullWidth
              disabled={!isDraftReady}
              onClick={handleSaveAndExit}
            />

            <div className="mt-moaft-gap-m flex justify-center">
              <TextButton
                label="저장하지 않고 나가기"
                underline
                onClick={handleLeaveWithoutSaving}
              />
            </div>
          </section>
        </div>
      )}

      {/* 임시저장 모달 */}
      {isDraftSaveOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="draft-save-title"
            className="w-full max-w-[498px] rounded-moaft-m bg-surface-light p-moaft-padding-xl"
          >
            <div className="mb-moaft-gap-l flex items-center justify-between">
              <h2
                id="draft-save-title"
                className="typo-ko-label-1-medium text-fg-neutral-title"
              >
                임시저장
              </h2>

              <button
                type="button"
                aria-label="닫기"
                onClick={handleCloseDraftSave}
                className="flex size-6 items-center justify-center"
              >
                <img
                  src={iconClose}
                  alt=""
                  aria-hidden="true"
                  className="size-6"
                />
              </button>
            </div>

            <TextField
              id="draft-title"
              label="작업 제목"
              placeholder="무제"
              value={draftTitle}
              onChange={setDraftTitle}
              maxLength={40}
              showCaption={false}
            />

            <div className="mt-moaft-gap-l">
              <ActionButton
                label="저장"
                size="M"
                fullWidth
                disabled={!isDraftReady}
                onClick={handleDraftSave}
              />
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
