import { useCallback, useEffect, useRef, useState } from "react";
import type { Ref } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { DragDropProvider, DragOverlay } from "@dnd-kit/react";
import { isSortable, useSortable } from "@dnd-kit/react/sortable";
import { getRecordDraft, updateRecordDraft } from "../../utils/recordDraftDB";

import Header from "../../components/layout/Header";
import Sidebar from "../../components/layout/Sidebar";
import SheetHeader from "../../components/ui/SheetHeader";
import PromptCard from "../../components/common/PromptCard";
import UploadZone from "../../components/common/UploadZone";
import ResultFilePreview from "../../components/common/ResultFilePreview";
import ActionButton from "../../components/ui/ActionButton";
import IconButton from "../../components/ui/IconButton";
import iconCheck from "../../assets/icons/IconCheck.svg";
import Combobox from "../../components/ui/Combobox";
import Select from "../../components/ui/Select";
import TagChip from "../../components/ui/TagChip";
import TextArea from "../../components/ui/TextArea";
import TextField from "../../components/ui/TextField";
import TextButton from "../../components/ui/TextButton";
import StepListItem from "../../components/common/StepListItem";
import Menu from "../../components/ui/Menu";
import MenuItem from "../../components/ui/MenuItem";
import type {
  ProcessRecordReviewState,
  ProcessStep,
  PromptCardData,
} from "../../types/recordCreation";

import masterSymbol from "../../assets/icons/MasterSymbol.svg";
import aiResultPlaceholder from "../../assets/records/ai-result-placeholder.png";
import iconClose from "../../assets/icons/IconClose.svg";
import iconText from "../../assets/icons/IconText.svg";
import iconEdit from "../../assets/icons/IconEdit.svg";
import iconPlus from "../../assets/icons/IconPlus.svg";

type EditableStep = ProcessStep & {
  tool: string[];
  image: string;
  file?: File;
  finalResultText?: string;
  finalResultUrl?: string;
  promptCards: PromptCardData[];
  isFinal?: boolean;
};

type SavedEditDraft = {
  draftTitle?: string;
  title: string;
  type: string;
  category: string;
  hashtags: string[];
  selectedStepId?: string;
  steps: EditableStep[];
  recordInfo?: ProcessRecordReviewState["recordInfo"];
  reviewState?: Pick<ProcessRecordReviewState, "recordInfo">;
};

// 기록 내용 편집 화면: 제목, 분류, 해시태그, 단계별 결과물과 설명을 정리
// 유형별 카테고리 선택지: 현재는 기획 기준을 정적 목록으로 관리
const categoryOptionsByType: Record<string, string[]> = {
  이미지: [
    "일러스트",
    "3D 이미지",
    "사진·실사",
    "그래픽·포스터",
    "캐릭터",
    "UI·디자인",
    "기타",
  ],
  영상: [
    "숏폼·릴스",
    "애니메이션",
    "모션그래픽",
    "광고 영상",
    "튜토리얼 영상",
    "기타",
  ],
  텍스트: [
    "글쓰기",
    "개발·코딩",
    "교육·학습",
    "기획·아이디어",
    "업무·문서",
    "리서치·분석",
    "마케팅·카피",
    "기타",
  ],
  "결과물 링크": ["웹사이트", "서비스", "문서", "기타"],
  파일: [
    "문서",
    "프레젠테이션",
    "스프레드시트",
    "디자인 원본",
    "압축 파일",
    "기타",
  ],
};

const isValidResultUrl = (value: string) => {
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

const toolOptions = [
  { label: "ChatGPT", value: "ChatGPT" },
  { label: "Claude", value: "Claude" },
  { label: "알 수 없음", value: "알 수 없음" },
];

type SortableEditStepProps = {
  step: EditableStep;
  index: number;
  active: boolean;
  showError: boolean;
  onSelect: () => void;
  onDelete: () => void;
};

function SortableEditStep({
  step,
  index,
  active,
  showError,
  onSelect,
  onDelete,
}: SortableEditStepProps) {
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
      className={`${sortable.isDragging ? "opacity-40" : ""} ${
        showError ? "!ring-border-system-error" : ""
      }`}
      title={step.title}
      status={step.title.trim() ? "filled" : "empty"}
      description={step.tool.join(", ") || "사용 도구"}
      active={active}
      final={isFinal}
      stepNumber={index}
      badge={false}
      showCheckmark={false}
      handle={!isFinal}
      thumbnailSrc={
        step.file && !step.file.type.startsWith("image/")
          ? aiResultPlaceholder
          : step.image || aiResultPlaceholder
      }
      onClick={onSelect}
      type="edit"
      trailingAction={!isFinal}
      onDelete={onDelete}
    />
  );
}

export default function ProcessRecordEditPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const routeState = location.state as
    | (ProcessRecordReviewState & {
        draftId?: string;
        returnTo?: string;
      })
    | null;

  const draftId =
    routeState?.draftId ??
    sessionStorage.getItem("moaft-active-record-draft-id") ??
    "";
  const initialResultFile = routeState?.recordInfo?.finalResultFile;
  const initialFinalResultPreviewRef = useRef("");
  const initialSteps: EditableStep[] = (routeState?.processSteps ?? []).map(
    (step) => {
      const candidate = routeState?.selectedResultsByStep?.[step.id];

      return {
        ...step,
        tool: step.tool,
        image: candidate?.image ?? "",
        promptCards: candidate?.promptCards ?? [],
      };
    },
  );

  const initialStepOrder =
    routeState?.stepOrder ?? initialSteps.map((step) => step.id);
  const orderedSteps = initialStepOrder
    .map((id) => initialSteps.find((step) => step.id === id))
    .filter((step): step is EditableStep => Boolean(step));

  // 이전 화면에서 분석 단계가 전달되지 않은 경우 새 작업 단계 하나를 준비
  const editableSteps: EditableStep[] =
    orderedSteps.length > 0
      ? orderedSteps
      : [
          {
            id: "step-1",
            title: "",
            tool: [],
            image: "",
            promptCards: [],
          },
        ];

  // 편집할 단계와 제목·유형·카테고리·해시태그
  const [steps, setSteps] = useState<EditableStep[]>(() => [
    {
      id: "final",
      title: "최종 결과물",
      tool: [],
      image: "",
      file: initialResultFile,
      finalResultText: routeState?.recordInfo?.finalResultText,
      finalResultUrl: routeState?.recordInfo?.finalResultUrl,
      promptCards: [],
      isFinal: true,
    },
    ...editableSteps,
  ]);

  const [selectedStepId, setSelectedStepId] = useState(
    () => editableSteps[0]?.id ?? "final",
  );
  const [title, setTitle] = useState(routeState?.recordInfo?.title ?? "");
  const [type, setType] = useState(routeState?.recordInfo?.type ?? "");
  const [category, setCategory] = useState(
    routeState?.recordInfo?.category ?? "",
  );
  const [hashtags, setHashtags] = useState(
    routeState?.recordInfo?.hashtags ?? [],
  );
  // 해시태그 추천 창과 단계 추가 메뉴
  const [isHashtagModalOpen, setIsHashtagModalOpen] = useState(false);
  const [hashtagSearch, setHashtagSearch] = useState("");
  const [draftHashtags, setDraftHashtags] = useState<string[]>([]);
  const [isPromptMenuOpen, setIsPromptMenuOpen] = useState(false);
  const [fileUploadError, setFileUploadError] = useState("");
  const [activeStepId, setActiveStepId] = useState<string | null>(null);
  // 임시저장 상태와 화면 이탈 확인 창
  const [isExitDialogOpen, setIsExitDialogOpen] = useState(false);
  const [isDraftSaveOpen, setIsDraftSaveOpen] = useState(false);
  const [draftTitle, setDraftTitle] = useState("");
  const [shouldLeaveAfterSave, setShouldLeaveAfterSave] = useState(false);
  const [hasAttemptedNext, setHasAttemptedNext] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"saving" | "saved" | null>(null);
  const [savedAtText, setSavedAtText] = useState("");
  const [isDraftReady, setIsDraftReady] = useState(false);
  const [draftLoadFailed, setDraftLoadFailed] = useState(false);
  const [draftLoadAttempt, setDraftLoadAttempt] = useState(0);
  const [restoredDraft, setRestoredDraft] = useState<SavedEditDraft>();
  const [storedRecordInfo, setStoredRecordInfo] =
    useState<ProcessRecordReviewState["recordInfo"]>();
  const [pendingDestination, setPendingDestination] = useState<string>();
  const originalInput = routeState?.recordInfo ?? storedRecordInfo;

  // 기록 내용 저장: 자동저장, 임시저장, 다음 화면 이동에서 함께 사용
  const persistEdit = useCallback(
    async (draftName: string) => {
      const savedSteps = steps.map(({ image, ...step }) => ({
        ...step,
        ...(step.file ? {} : { image }),
      }));

      // 같은 저장 자료에 공개 설정과 분석 확인 내용이 있어 기존 값을 유지
      await updateRecordDraft(draftId, (current) => ({
        ...current,
        draftTitle: draftName.trim() || title.trim() || "무제",
        recordInfo: originalInput ?? current.recordInfo,
        title,
        type,
        category,
        hashtags,
        selectedStepId,
        steps: savedSteps,
      }));
    },
    [
      draftId,
      originalInput,
      title,
      type,
      category,
      hashtags,
      selectedStepId,
      steps,
    ],
  );

  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrlsRef = useRef(new Set<string>());

  // 화면 확인용 해시태그 추천 목록. 서버 추천 기능을 연결하면 이 목록을 검색 결과로 바꿈
  const hashtagSuggestions = [
    "브랜드매거진",
    "브랜드",
    "브랜딩",
    "포스터",
    "레이아웃",
    "일러스트",
  ];

  const filteredHashtags = hashtagSuggestions.filter((tag) =>
    tag.includes(hashtagSearch.trim().replace(/^#/, "")),
  );

  const selectedStep =
    steps.find((step) => step.id === selectedStepId) ?? steps[0];
  const activeStep = steps.find((step) => step.id === activeStepId) ?? null;

  // 다음 단계로 이동할 때 필요한 필수 입력값을 계산
  const processSteps = steps.filter((step) => !step.isFinal);
  const finalSteps = steps.filter((step) => step.isFinal);
  const processStepListError =
    hasAttemptedNext && processSteps.length === 0
      ? "제작 과정을 1개 이상 추가해주세요."
      : "";

  const hasPrompt = steps.some((step) =>
    step.promptCards.some((card) => card.prompt?.trim()),
  );

  const isFormValid =
    Boolean(title.trim()) &&
    Boolean(type) &&
    Boolean(categoryOptionsByType[type]?.includes(category)) &&
    finalSteps.length === 1 &&
    Boolean(
      finalSteps[0]?.file ||
      finalSteps[0]?.image ||
      finalSteps[0]?.finalResultText?.trim() ||
      (finalSteps[0]?.finalResultUrl?.trim() &&
        isValidResultUrl(finalSteps[0]?.finalResultUrl ?? "")),
    ) &&
    processSteps.length >= 1 &&
    processSteps.length <= 10 &&
    processSteps.every((step) => Boolean(step.title.trim())) &&
    hasPrompt;

  const titleError =
    hasAttemptedNext && !title.trim() ? "작업 제목을 입력해주세요." : "";
  const categoryError =
    hasAttemptedNext && !categoryOptionsByType[type]?.includes(category)
      ? "세부 카테고리를 선택해주세요."
      : "";
  const typeError =
    hasAttemptedNext && !type
      ? "유형 정보를 불러오지 못했어요. 이전 화면에서 다시 확인해주세요."
      : "";
  const selectedStepTitleError =
    hasAttemptedNext &&
    selectedStep &&
    !selectedStep.isFinal &&
    !selectedStep.title.trim()
      ? "단계 이름을 입력해주세요."
      : "";
  const finalResultError =
    hasAttemptedNext && finalSteps[0]?.finalResultUrl !== undefined
      ? isValidResultUrl(finalSteps[0]?.finalResultUrl ?? "")
        ? ""
        : "http:// 또는 https://로 시작하는 URL을 입력해주세요."
      : hasAttemptedNext &&
          !finalSteps[0]?.file &&
          !finalSteps[0]?.image &&
          !finalSteps[0]?.finalResultText?.trim()
        ? "최종 결과물을 등록해주세요."
        : "";
  const hasPromptError =
    hasAttemptedNext && !hasPrompt ? "프롬프트를 하나 이상 입력해주세요." : "";
  const formError =
    hasAttemptedNext && !isFormValid ? "아직 채워지지 않은 항목이 있어요." : "";

  useEffect(() => {
    const previewUrls = previewUrlsRef.current;

    return () => {
      previewUrls.forEach((url) => URL.revokeObjectURL(url));
      previewUrls.clear();
    };
  }, []);

  useEffect(() => {
    if (!draftId) return;

    let cancelled = false;

    getRecordDraft<SavedEditDraft>(draftId)
      .then((saved) => {
        if (cancelled) return;
        const data = saved?.data;
        setStoredRecordInfo(data?.recordInfo ?? data?.reviewState?.recordInfo);

        // 입력·분석 화면과 저장 ID를 공유하므로, 편집 화면 데이터가 실제로 저장됐는지 확인
        if (
          !data ||
          typeof data.title !== "string" ||
          typeof data.type !== "string" ||
          typeof data.category !== "string" ||
          !Array.isArray(data.hashtags) ||
          !Array.isArray(data.steps)
        ) {
          return;
        }

        const restoredSteps = data.steps.map((step) => {
          if (!step.file) return step;

          const image = URL.createObjectURL(step.file);
          previewUrlsRef.current.add(image);

          return { ...step, image };
        });

        setRestoredDraft({ ...data, steps: restoredSteps });
        setDraftTitle(data.draftTitle ?? "");
        setTitle(data.title);
        setType(data.type);
        setCategory(data.category);
        setHashtags(data.hashtags);
        setSteps(restoredSteps);
        setSelectedStepId(
          data.selectedStepId ?? restoredSteps[0]?.id ?? "final",
        );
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
  }, [draftId, draftLoadAttempt]);

  // 편집 내용 자동저장: 지금은 브라우저 저장소에 기록. 서버 연결 시 편집값과 업로드한 파일 ID를 보냄
  // 마지막 입력 후 2초 뒤 편집 내용을 자동 저장
  useEffect(() => {
    if (!isDraftReady || !draftId || isExitDialogOpen || isDraftSaveOpen)
      return;

    const timeoutId = window.setTimeout(async () => {
      setSaveStatus("saving");

      try {
        await persistEdit(draftTitle);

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
    draftId,
    isExitDialogOpen,
    isDraftSaveOpen,
    draftTitle,
    persistEdit,
  ]);

  // 입력 화면에서 받은 결과물 파일의 미리보기 주소를 이 화면에서 관리
  useEffect(() => {
    if (!initialResultFile) return;

    const previewUrl = URL.createObjectURL(initialResultFile);
    initialFinalResultPreviewRef.current = previewUrl;
    previewUrlsRef.current.add(previewUrl);

    setSteps((currentSteps) =>
      currentSteps.map((step) =>
        step.isFinal
          ? { ...step, file: initialResultFile, image: previewUrl }
          : step,
      ),
    );
  }, [initialResultFile]);

  const handleStepTitleChange = (value: string) => {
    setSteps((currentSteps) =>
      currentSteps.map((step) =>
        step.id === selectedStepId ? { ...step, title: value } : step,
      ),
    );
  };

  const handleStepToolsChange = (value: string[]) => {
    setSteps((currentSteps) =>
      currentSteps.map((step) =>
        step.id === selectedStepId ? { ...step, tool: value } : step,
      ),
    );
  };

  // 결과물은 브라우저 임시 미리보기 주소로 표시하고 파일 자체는 브라우저 저장소에 보관
  // 파일 업로드 기능 연결 후에는 업로드된 파일 ID를 해당 단계에 저장
  const handleResultFileSelect = (files: File[]) => {
    const file = files[0];

    if (!file || !selectedStep) return;

    if (file.size >= 50 * 1024 * 1024) {
      setFileUploadError("파일은 50MB 미만으로 업로드해주세요.");
      return;
    }

    if (selectedStep.isFinal) {
      const nextType = file.type.startsWith("image/")
        ? "이미지"
        : file.type.startsWith("video/")
          ? "영상"
          : "파일";

      setType(nextType);
      setCategory((currentCategory) =>
        categoryOptionsByType[nextType]?.includes(currentCategory)
          ? currentCategory
          : "",
      );
    }

    const previewUrl = URL.createObjectURL(file);
    previewUrlsRef.current.add(previewUrl);
    setFileUploadError("");

    setSteps((currentSteps) =>
      currentSteps.map((step) =>
        step.id === selectedStepId
          ? { ...step, image: previewUrl, file }
          : step,
      ),
    );
  };

  const handleOpenHashtagModal = () => {
    setDraftHashtags(hashtags);
    setHashtagSearch("");
    setIsHashtagModalOpen(true);
  };

  const handleToggleDraftHashtag = (tag: string) => {
    setDraftHashtags((current) => {
      if (current.includes(tag)) {
        return current.filter((item) => item !== tag);
      }

      if (current.length >= 5) return current;

      return [...current, tag];
    });
  };

  const handleRegisterHashtags = () => {
    setHashtags(draftHashtags);
    setIsHashtagModalOpen(false);
  };

  const handleCloseHashtagModal = () => {
    setIsHashtagModalOpen(false);
  };

  const handleDeleteStep = (stepId: string) => {
    const stepIndex = steps.findIndex((step) => step.id === stepId);
    const stepToDelete = steps[stepIndex];

    if (!stepToDelete || stepToDelete.isFinal) return;

    const nextSteps = steps.filter((step) => step.id !== stepId);
    setSteps(nextSteps);

    if (selectedStepId === stepId) {
      setSelectedStepId(nextSteps[Math.max(0, stepIndex - 1)]?.id ?? "final");
    }
  };

  const handleAddStep = () => {
    if (steps.filter((step) => !step.isFinal).length >= 10) return;

    const newStep: EditableStep = {
      id: crypto.randomUUID(),
      title: "",
      tool: [],
      image: "",
      promptCards: [],
    };

    setSteps((currentSteps) => [...currentSteps, newStep]);
    setSelectedStepId(newStep.id);
  };

  const handleRequestExit = (destination?: string) => {
    setPendingDestination(destination);
    setIsExitDialogOpen(true);
  };

  const handleCloseExitDialog = () => {
    setIsExitDialogOpen(false);
  };

  const handleSaveAndExit = () => {
    setIsExitDialogOpen(false);
    setShouldLeaveAfterSave(true);
    setIsDraftSaveOpen(true);
  };

  const navigateAfterExit = () => {
    if (pendingDestination) {
      navigate(pendingDestination);
      return;
    }

    navigate(
      routeState?.returnTo === "/records/new"
        ? `/records/new?draftId=${encodeURIComponent(draftId)}`
        : (routeState?.returnTo ??
            `/records/new?draftId=${encodeURIComponent(draftId)}`),
      {
        state: { ...(routeState ?? {}), draftId },
      },
    );
  };

  const handleLeaveWithoutSaving = () => {
    setIsExitDialogOpen(false);
    navigateAfterExit();
  };

  const handleOpenDraftSave = () => {
    setShouldLeaveAfterSave(false);
    setIsDraftSaveOpen(true);
  };

  const handleCloseDraftSave = () => {
    setIsDraftSaveOpen(false);
    setShouldLeaveAfterSave(false);
  };

  // 임시저장 버튼 동작: 현재 브라우저 저장소에 기록. 서버 임시저장 기능 연결 지점
  const handleDraftSave = async () => {
    if (!isDraftReady) return;
    const shouldNavigateAfterSave = shouldLeaveAfterSave;

    if (!draftId) {
      console.error("임시저장 ID가 없습니다.");
      return;
    }

    setSaveStatus("saving");

    try {
      await persistEdit(draftTitle);
    } catch (error) {
      console.error("임시저장에 실패했어요.", error);
      setSaveStatus(null);
      setSavedAtText("");
      return;
    }

    setSaveStatus("saved");
    setSavedAtText("마지막 저장: 방금");
    setIsDraftSaveOpen(false);
    setShouldLeaveAfterSave(false);

    if (shouldNavigateAfterSave) navigateAfterExit();
  };

  const handlePromptCardChange = (
    cardId: string,
    field: "description" | "prompt",
    value: string,
  ) => {
    setSteps((currentSteps) =>
      currentSteps.map((step) => {
        if (step.id !== selectedStepId) return step;

        return {
          ...step,
          promptCards: step.promptCards.map((card) =>
            card.id === cardId ? { ...card, [field]: value } : card,
          ),
        };
      }),
    );
  };

  const handleDeletePromptCard = (cardId: string) => {
    setSteps((currentSteps) =>
      currentSteps.map((step) =>
        step.id === selectedStepId
          ? {
              ...step,
              promptCards: step.promptCards.filter(
                (card) => card.id !== cardId,
              ),
            }
          : step,
      ),
    );
  };

  const handleAddPromptCard = (type: PromptCardData["type"]) => {
    if (!selectedStep) return;

    const newCard: PromptCardData = {
      id: crypto.randomUUID(),
      type,
      description: "",
      ...(type === "prompt" ? { prompt: "" } : {}),
    };

    setSteps((currentSteps) =>
      currentSteps.map((step) =>
        step.id === selectedStep.id
          ? { ...step, promptCards: [...step.promptCards, newCard] }
          : step,
      ),
    );

    setIsPromptMenuOpen(false);
  };

  const handleReset = () => {
    setTitle(
      originalInput?.title ??
        (originalInput ? "" : (restoredDraft?.title ?? "")),
    );
    setType(originalInput?.type ?? restoredDraft?.type ?? "");
    setCategory(
      originalInput
        ? (originalInput.category ?? "")
        : (restoredDraft?.category ?? ""),
    );
    setHashtags(
      originalInput
        ? (originalInput.hashtags ?? [])
        : (restoredDraft?.hashtags ?? []),
    );
    setHasAttemptedNext(false);
    setFileUploadError("");
    const restoredResult = restoredDraft?.steps.find((step) => step.isFinal);
    const baselineResult: EditableStep = {
      id: "final",
      title: "최종 결과물",
      tool: [],
      image: "",
      promptCards: [],
      isFinal: true,
    };
    const hasOriginalResult =
      originalInput &&
      (originalInput.finalResultFile ||
        originalInput.finalResultText !== undefined ||
        originalInput.finalResultUrl !== undefined);
    if (hasOriginalResult) {
      const file = originalInput.finalResultFile;
      const image = file
        ? initialFinalResultPreviewRef.current || URL.createObjectURL(file)
        : "";
      if (image) previewUrlsRef.current.add(image);
      Object.assign(baselineResult, {
        image,
        file,
        finalResultText: originalInput.finalResultText,
        finalResultUrl: originalInput.finalResultUrl,
      });
    }
    setSteps([
      hasOriginalResult ? baselineResult : (restoredResult ?? baselineResult),
      ...editableSteps,
    ]);
    setSelectedStepId(editableSteps[0]?.id ?? "final");
  };

  // 필수 입력을 확인한 뒤 공개·복제 설정 화면에 편집 내용과 저장 ID를 전달
  // 현재는 브라우저 저장소에 먼저 기록하며, 최종 기록 생성 기능은 설정 화면에서 처리
  const handleNext = async () => {
    if (!isDraftReady) return;
    setHasAttemptedNext(true);

    if (!isFormValid) {
      if (
        !finalSteps[0]?.image &&
        !finalSteps[0]?.file &&
        !finalSteps[0]?.finalResultText?.trim() &&
        (!finalSteps[0]?.finalResultUrl?.trim() ||
          !isValidResultUrl(finalSteps[0]?.finalResultUrl ?? ""))
      ) {
        setSelectedStepId("final");
      }
      return;
    }

    if (!draftId) {
      console.error("임시저장 ID가 없습니다.");
      return;
    }

    setSaveStatus("saving");

    try {
      await persistEdit(draftTitle);
    } catch (error) {
      console.error("다음 단계로 이동하기 전에 저장하지 못했어요.", error);
      setSaveStatus(null);
      setSavedAtText("");
      return;
    }

    setSaveStatus("saved");
    setSavedAtText("마지막 저장: 방금");

    navigate("/records/new/settings", {
      state: {
        ...(routeState ?? {}),
        draftId,
        recordInfo: originalInput,
        draftTitle: draftTitle.trim() || title.trim() || "무제",
        title,
        type,
        category,
        hashtags,
        steps,
      },
    });
  };

  // ===== 화면 렌더링: 기본정보/단계 편집, 결과물/프롬프트, 등록 모달 =====
  return (
    <div className="flex h-dvh overflow-hidden bg-fill-tertiary-assistive">
      <Sidebar profileSrc={masterSymbol} onItemNavigate={handleRequestExit} />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <Header
          type="record"
          breadcrumbType="step2"
          onBackClick={() => handleRequestExit()}
          onSaveClick={handleOpenDraftSave}
          saveStatus={saveStatus}
          savedAtText={savedAtText}
          onStep1Click={() =>
            handleRequestExit(
              routeState?.returnTo === "/records/new"
                ? `/records/new?draftId=${encodeURIComponent(draftId)}`
                : (routeState?.returnTo ??
                    `/records/new?draftId=${encodeURIComponent(draftId)}`),
            )
          }
          saveDisabled={!isDraftReady}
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
            <div
              className="min-h-0 flex-1 overflow-y-auto px-moaft-padding-xl pb-moaft-padding-l pt-moaft-padding-xxl"
              onWheel={(event) => {
                event.currentTarget.scrollBy({
                  top: event.deltaY,
                  behavior: "auto",
                });
              }}
            >
              <div className="flex flex-col gap-moaft-gap-s">
                <h2 className="typo-ko-heading-2-semibold text-fg-neutral-title">
                  전체 편집
                </h2>
                <p className="typo-ko-body-regular text-fg-neutral-weak">
                  단계별로 작업 내용을 정리해주세요
                </p>
              </div>

              <section className="mt-[40px] flex flex-col gap-[24px]">
                <TextField
                  id="record-title"
                  label="작업 제목"
                  value={title}
                  onChange={setTitle}
                  maxLength={40}
                  showCaption
                  errorMessage={titleError}
                />

                <div className="grid grid-cols-[128px_minmax(0,1fr)] gap-moaft-gap-s">
                  <Select
                    label="유형"
                    placeholder="유형 선택"
                    options={type ? [{ label: type, value: type }] : []}
                    value={type || null}
                    onChange={setType}
                    disabled
                    showCaption={false}
                    errorMessage={typeError}
                  />

                  <Select
                    label="세부 카테고리"
                    placeholder="세부 카테고리 선택"
                    options={(categoryOptionsByType[type] ?? []).map(
                      (option) => ({ label: option, value: option }),
                    )}
                    value={category || null}
                    onChange={setCategory}
                    errorMessage={categoryError}
                  />
                </div>

                <section className="flex flex-col gap-moaft-gap-s">
                  <div className="flex items-center justify-between">
                    <h3 className="typo-ko-label-2-medium text-fg-neutral-description">
                      해시태그
                    </h3>
                    <span className="typo-ko-caption-regular text-fg-neutral-caption">
                      {hashtags.length}/5
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-moaft-gap-xs">
                    {hashtags.map((tag) => (
                      <TagChip
                        key={tag}
                        label={tag}
                        style="neutral"
                        removeButton
                        onRemove={() =>
                          setHashtags((current) =>
                            current.filter((item) => item !== tag),
                          )
                        }
                      />
                    ))}

                    {hashtags.length < 5 && (
                      <button
                        type="button"
                        onClick={handleOpenHashtagModal}
                        className="flex size-8 items-center justify-center rounded-moaft-full bg-fill-tertiary-default typo-ko-body-semibold text-fg-neutral-inverse"
                        aria-label="해시태그 추가"
                      >
                        <img
                          src={iconPlus}
                          alt=""
                          aria-hidden="true"
                          className="size-5"
                          style={{ filter: "brightness(0) invert(1)" }}
                        />
                      </button>
                    )}
                  </div>
                </section>

                <section className="mt-[40px] flex min-h-0 flex-1 flex-col gap-moaft-gap-m">
                  <div className="flex items-center justify-between">
                    <h3 className="typo-ko-label-2-medium text-fg-neutral-description">
                      제작 과정
                    </h3>
                    <span className="typo-ko-caption-regular text-fg-neutral-caption">
                      {steps.filter((step) => !step.isFinal).length}/10
                    </span>
                  </div>

                  <DragDropProvider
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
                    <div className="flex flex-col gap-moaft-gap-s">
                      {steps.map((step, index) => (
                        <SortableEditStep
                          key={step.id}
                          step={step}
                          index={index}
                          active={selectedStepId === step.id}
                          showError={
                            hasAttemptedNext &&
                            !step.isFinal &&
                            !step.title.trim()
                          }
                          onSelect={() => setSelectedStepId(step.id)}
                          onDelete={() => handleDeleteStep(step.id)}
                        />
                      ))}
                    </div>

                    <DragOverlay
                      dropAnimation={{
                        duration: 180,
                        easing: "ease-out",
                      }}
                    >
                      {activeStep ? (
                        <StepListItem
                          className="w-[352px] shadow-lg"
                          title={activeStep.title}
                          status={activeStep.title.trim() ? "filled" : "empty"}
                          description={
                            activeStep.tool.join(", ") || "사용 도구"
                          }
                          active={selectedStepId === activeStep.id}
                          final={Boolean(activeStep.isFinal)}
                          stepNumber={steps.findIndex(
                            (step) => step.id === activeStep.id,
                          )}
                          badge={false}
                          showCheckmark={false}
                          handle={false}
                          type="edit"
                          trailingAction={false}
                        />
                      ) : null}
                    </DragOverlay>
                  </DragDropProvider>

                  {processStepListError && (
                    <p className="typo-ko-caption-regular text-fg-system-strong">
                      {processStepListError}
                    </p>
                  )}

                  <ActionButton
                    label="단계 추가하기"
                    variant="tertiary"
                    fullWidth
                    disabled={
                      steps.filter((step) => !step.isFinal).length >= 10
                    }
                    onClick={handleAddStep}
                  />
                </section>
              </section>
            </div>

            <div className="flex flex-col gap-moaft-gap-s bg-surface-light px-moaft-padding-xl pb-moaft-padding-xxl pt-moaft-padding-m">
              {formError && (
                <p className="typo-ko-caption-medium text-center text-fg-system-strong">
                  {formError}
                </p>
              )}

              <div className="flex gap-moaft-gap-s">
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
                  disabled={!isDraftReady || (hasAttemptedNext && !isFormValid)}
                  onClick={handleNext}
                />
              </div>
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
            {selectedStep ? (
              <>
                {!selectedStep.isFinal && (
                  <div className="mb-[40px] grid grid-cols-[280px_minmax(0,1fr)] gap-[12px]">
                    <Combobox
                      label="사용 도구"
                      placeholder="도구를 검색하거나 선택하세요"
                      options={toolOptions}
                      selection="multiple"
                      value={selectedStep.tool}
                      onChange={handleStepToolsChange}
                      showCaption={false}
                    />

                    <TextField
                      id="step-name"
                      label="단계 이름"
                      value={selectedStep.title}
                      onChange={handleStepTitleChange}
                      maxLength={40}
                      showCaption
                      errorMessage={selectedStepTitleError}
                    />
                  </div>
                )}

                <div className="grid grid-cols-[428px_440px] items-start gap-moaft-gap-l">
                  <section className="flex min-w-0 flex-col gap-moaft-gap-m">
                    <h3 className="typo-ko-body-regular text-fg-neutral-description">
                      {selectedStep.isFinal ? "최종 결과물" : "단계별 결과물"}
                    </h3>

                    <div className="relative h-[540px] w-full">
                      <input
                        ref={fileInputRef}
                        type="file"
                        className="hidden"
                        onChange={(event) => {
                          const file = event.currentTarget.files?.[0];
                          if (file) handleResultFileSelect([file]);
                          event.currentTarget.value = "";
                        }}
                      />

                      {selectedStep.isFinal &&
                      selectedStep.finalResultText !== undefined ? (
                        <TextArea
                          id="final-result-text"
                          label="최종 결과물 내용"
                          placeholder="결과물 내용을 입력해주세요."
                          value={selectedStep.finalResultText}
                          onChange={(value) =>
                            setSteps((currentSteps) =>
                              currentSteps.map((step) =>
                                step.id === selectedStep.id
                                  ? { ...step, finalResultText: value }
                                  : step,
                              ),
                            )
                          }
                          className="h-full [&_textarea]:min-h-[540px]"
                        />
                      ) : selectedStep.isFinal &&
                        selectedStep.finalResultUrl !== undefined ? (
                        <TextField
                          id="final-result-url"
                          label="최종 결과물 URL"
                          placeholder="결과물 링크를 입력해주세요."
                          value={selectedStep.finalResultUrl}
                          onChange={(value) =>
                            setSteps((currentSteps) =>
                              currentSteps.map((step) =>
                                step.id === selectedStep.id
                                  ? { ...step, finalResultUrl: value }
                                  : step,
                              ),
                            )
                          }
                        />
                      ) : selectedStep.file || selectedStep.image ? (
                        <ResultFilePreview
                          file={selectedStep.file}
                          src={selectedStep.image || undefined}
                          onChangeFile={() => fileInputRef.current?.click()}
                          className="h-full w-full"
                        />
                      ) : (
                        <UploadZone
                          state={
                            fileUploadError ||
                            (finalResultError && selectedStep.isFinal)
                              ? "error"
                              : "default"
                          }
                          onFilesSelect={handleResultFileSelect}
                          className="h-[200px] min-h-0"
                        />
                      )}

                      {fileUploadError && (
                        <p className="mt-moaft-gap-xs typo-ko-caption-regular text-fg-system-strong">
                          {fileUploadError}
                        </p>
                      )}

                      {finalResultError && selectedStep.isFinal && (
                        <p className="mt-moaft-gap-xs typo-ko-caption-regular text-fg-system-strong">
                          {finalResultError}
                        </p>
                      )}
                    </div>
                  </section>

                  <section className="flex w-[420px] flex-col gap-moaft-gap-m">
                    <h3 className="typo-ko-body-regular text-fg-neutral-description">
                      {selectedStep.isFinal
                        ? "AI 정리 자료"
                        : "프롬프트 및 설명"}
                    </h3>

                    {selectedStep.isFinal ? (
                      <div className="flex flex-col gap-moaft-gap-m">
                        {originalInput?.aiMaterials?.map((material) => (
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
                      <>
                        <div className="flex flex-col gap-moaft-gap-m">
                          {selectedStep.promptCards.map((card) => (
                            <PromptCard
                              key={card.id}
                              type={card.type}
                              mode="edit"
                              description={card.description}
                              prompt={card.prompt}
                              copyButton={false}
                              onDescriptionChange={(value) =>
                                handlePromptCardChange(
                                  card.id,
                                  "description",
                                  value,
                                )
                              }
                              onPromptChange={(value) =>
                                handlePromptCardChange(card.id, "prompt", value)
                              }
                              onDelete={() => handleDeletePromptCard(card.id)}
                              className="w-full max-w-none"
                            />
                          ))}
                        </div>

                        <div className="relative">
                          <ActionButton
                            label="추가하기"
                            variant="tertiary"
                            fullWidth
                            onClick={() =>
                              setIsPromptMenuOpen((current) => !current)
                            }
                          />

                          {isPromptMenuOpen && (
                            <div
                              role="menu"
                              className="absolute bottom-full left-1/2 z-20 mb-moaft-gap-xs -translate-x-1/2"
                            >
                              <Menu className="!w-[208px]">
                                <MenuItem
                                  label="프롬프트 추가"
                                  leadingIcon={
                                    <img
                                      src={iconText}
                                      alt=""
                                      aria-hidden="true"
                                    />
                                  }
                                  showArrow={false}
                                  onClick={() => handleAddPromptCard("prompt")}
                                />

                                <MenuItem
                                  label="설명 추가"
                                  leadingIcon={
                                    <img
                                      src={iconEdit}
                                      alt=""
                                      aria-hidden="true"
                                    />
                                  }
                                  showArrow={false}
                                  onClick={() =>
                                    handleAddPromptCard("description-only")
                                  }
                                />
                              </Menu>
                            </div>
                          )}
                        </div>

                        {hasPromptError && (
                          <p className="typo-ko-caption-regular text-fg-system-strong">
                            {hasPromptError}
                          </p>
                        )}
                      </>
                    )}
                  </section>
                </div>
              </>
            ) : (
              <div className="flex min-h-[300px] items-center justify-center">
                <p className="typo-ko-body-regular text-fg-neutral-description">
                  이전 화면에서 전달된 제작 과정이 없어요.
                </p>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* 뒤로가기 시 이탈 확인 모달 */}
      {isExitDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-label={
              pendingDestination
                ? "작성 중인 내용을 임시저장할까요?"
                : "기록 정리로 돌아가시겠어요?"
            }
            className={`w-full rounded-moaft-m bg-surface-light ${
              pendingDestination
                ? "max-w-[568px] p-moaft-padding-xl"
                : "min-h-[204px] max-w-[400px] p-[24px]"
            }`}
          >
            <div
              className={pendingDestination ? "mb-moaft-gap-s" : "mb-[24px]"}
            >
              {pendingDestination ? (
                <SheetHeader
                  title="작성 중인 내용을 임시저장할까요?"
                  showDescription={false}
                  onClose={handleCloseExitDialog}
                />
              ) : (
                <h2 className="typo-ko-heading-2-semibold text-fg-neutral-title">
                  기록 정리로 돌아가시겠어요?
                </h2>
              )}
            </div>

            <p
              className={`typo-ko-body-regular text-fg-neutral-description ${
                pendingDestination ? "mb-moaft-gap-l" : "mb-[24px]"
              }`}
            >
              {pendingDestination
                ? "저장하지 않고 나가면 작성 중인 내용이 사라져요."
                : "AI 분석 결과를 다시 확인할 수 있지만, 현재 내용은 편집"}
              {!pendingDestination && <br />}
              {!pendingDestination && "단계에서의 수정사항은 반영되지 않아요."}
            </p>

            {pendingDestination ? (
              <>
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
              </>
            ) : (
              <div className="flex gap-moaft-gap-s">
                <ActionButton
                  label="취소"
                  size="M"
                  variant="tertiary"
                  fullWidth
                  onClick={handleCloseExitDialog}
                />
                <ActionButton
                  label="실행하기"
                  size="M"
                  variant="primary"
                  fullWidth
                  onClick={handleLeaveWithoutSaving}
                />
              </div>
            )}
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

              <IconButton
                icon={<img src={iconClose} alt="" aria-hidden="true" />}
                ariaLabel="닫기"
                onClick={handleCloseDraftSave}
                size="L"
              />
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

      {/* 해시태그 등록 모달 */}
      {isHashtagModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              handleCloseHashtagModal();
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="해시태그 등록하기"
            className="flex w-full max-w-[480px] flex-col gap-moaft-gap-m rounded-moaft-l bg-surface-light p-moaft-padding-xl"
          >
            <SheetHeader
              title="해시태그 등록하기"
              showDescription={false}
              onClose={handleCloseHashtagModal}
            />

            <TextField
              id="hashtag-search"
              value={hashtagSearch}
              onChange={setHashtagSearch}
              placeholder="해시태그를 검색하세요"
              showLabel={false}
              showCaption={false}
            />

            <div className="h-[200px] overflow-y-auto">
              {filteredHashtags.map((tag) => {
                const isSelected = draftHashtags.includes(tag);

                return (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleToggleDraftHashtag(tag)}
                    className={`flex w-full items-center justify-between rounded-moaft-s px-moaft-padding-m py-moaft-padding-s text-left ${
                      isSelected
                        ? "text-fg-primary-default"
                        : "text-fg-neutral-title"
                    }`}
                  >
                    <span>#{tag}</span>
                    {isSelected && (
                      <img
                        src={iconCheck}
                        alt=""
                        aria-hidden="true"
                        className="size-5 shrink-0"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-moaft-gap-s">
              <div className="flex items-center justify-between">
                <p className="typo-ko-label-2-medium text-fg-neutral-description">
                  선택된 태그
                </p>
                <p className="typo-ko-caption-regular text-fg-neutral-caption">
                  {draftHashtags.length}/5
                </p>
              </div>

              <div className="flex max-w-full gap-moaft-gap-xs overflow-x-auto">
                {draftHashtags.map((tag) => (
                  <TagChip
                    key={tag}
                    label={`#${tag}`}
                    style="neutral"
                    removeButton
                    onRemove={() => handleToggleDraftHashtag(tag)}
                    className="shrink-0"
                  />
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <ActionButton label="등록하기" onClick={handleRegisterHashtags} />
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
