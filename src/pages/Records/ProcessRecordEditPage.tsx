import { useCallback, useEffect, useRef, useState } from "react";
import type { Ref } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { DragDropProvider, DragOverlay } from "@dnd-kit/react";
import { isSortable, useSortable } from "@dnd-kit/react/sortable";
import {
  commitRecordDraft,
  discardRecordDraft,
  getRecordDraft,
  updateRecordDraft,
} from "../../utils/recordDraftDB";

import Header from "../../components/layout/Header";
import DraftSaveModal from "../../components/record/modals/DraftSaveModal";
import ExitDialog from "../../components/record/modals/ExitDialog";
import Dialog from "../../components/ui/Dialog";
import HashtagModal from "../../components/record/modals/HashtagModal";
import PromptCard from "../../components/record/cards/PromptCard";
import UploadZone from "../../components/record/UploadZone";
import ResultFilePreview from "../../components/record/ResultFilePreview";
import ActionButton from "../../components/ui/ActionButton";
import Combobox from "../../components/ui/Combobox";
import Select from "../../components/ui/Select";
import TagChip from "../../components/ui/TagChip";
import TextArea from "../../components/ui/TextArea";
import TextField from "../../components/ui/TextField";
import TextButton from "../../components/ui/TextButton";
import iconReset from "../../assets/icons/IconReset.svg";
import StepHeader from "../../components/record/StepHeader";
import StepListItem from "../../components/record/StepListItem";
import Menu from "../../components/ui/Menu";
import MenuItem from "../../components/ui/MenuItem";
import type {
  ProcessRecordReviewState,
  ProcessStep,
  PromptCardData,
} from "../../types/recordCreation";

import aiResultPlaceholder from "../../assets/records/ai-result-placeholder.png";
import iconText from "../../assets/icons/IconText.svg";
import iconEdit from "../../assets/icons/IconEdit.svg";
import iconPlus from "../../assets/icons/IconPlus.svg";
import { ROUTES } from "../../routes";
import { MOCK_HASHTAG_SUGGESTIONS } from "../../mocks/common";
import { MOCK_PROCESS_RECORD } from "../../mocks/processRecord";

const NAME_MAX_LENGTH = 30;

function limitName(value: string) {
  return value.slice(0, NAME_MAX_LENGTH).replace(/[\uD800-\uDBFF]$/, "");
}

type EditableStep = ProcessStep & {
  tool: string[];
  image: string;
  file?: File;
  finalResultText?: string;
  finalResultUrl?: string;
  promptCards: PromptCardData[];
  isFinal?: boolean;
};

function getResetComparisonSteps(steps: EditableStep[], ignoreEmptySteps: boolean) {
  return steps.flatMap((step) => {
    const promptCards = step.promptCards
      .map(({ type, description, prompt }) => ({ type, description, prompt: prompt ?? "" }))
      .filter((card) => !ignoreEmptySteps || card.description.trim() || card.prompt.trim());
    if (
      ignoreEmptySteps && !step.isFinal && !step.title.trim() &&
      !step.tool.length && !step.image && !step.file && !promptCards.length
    ) return [];

    const { file } = step;
    return [{
      id: step.id,
      title: step.title,
      tool: step.tool,
      image: file ? "" : step.image,
      file: file ? [file.name, file.size, file.type, file.lastModified] : null,
      finalResultText: step.finalResultText ?? "",
      finalResultUrl: step.finalResultUrl ?? "",
      promptCards,
    }];
  });
}

type SavedEditDraft = {
  draftTitle?: string;
  title: string;
  workDescription?: string;
  type: string;
  category: string;
  hashtags: string[];
  selectedStepId?: string;
  steps: EditableStep[];
  initialEditableSteps?: EditableStep[];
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
  showEmptyMark: boolean;
  onSelect: () => void;
  onDelete: () => void;
};

function SortableEditStep({
  step,
  index,
  active,
  showError,
  showEmptyMark,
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
      showEmptyMark={showEmptyMark}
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

function SortablePromptCard({
  card,
  index,
  disabled,
  onChange,
  onDelete,
}: {
  card: PromptCardData;
  index: number;
  disabled: boolean;
  onChange: (id: string, field: "description" | "prompt", value: string) => void;
  onDelete: (id: string) => void;
}) {
  const { ref: cardRef, isDropTarget, isDragSource } = useSortable({
    id: card.id,
    index,
    disabled,
  });

  return (
    <div
      ref={disabled ? undefined : cardRef}
      tabIndex={disabled ? undefined : 0}
      aria-label={`${index + 1}번째 ${card.type === "prompt" ? "프롬프트" : "설명"} 카드`}
      className={`${disabled ? "" : "cursor-grab active:cursor-grabbing"} ${
        isDropTarget && !isDragSource
          ? "rounded-moaft-m ring-2 ring-fg-primary-assistive"
          : ""
      }`}
    >
      <PromptCard
        type={card.type}
        mode="edit"
        description={card.description}
        descriptionPlaceholder="텍스트를 입력해주세요"
        prompt={card.prompt}
        copyButton={false}
        onDescriptionChange={(value) => onChange(card.id, "description", value)}
        onPromptChange={(value) => onChange(card.id, "prompt", value)}
        onDelete={() => onDelete(card.id)}
        className="w-full max-w-none"
      />
    </div>
  );
}

export default function ProcessRecordEditPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const routeState = location.state as
    | (ProcessRecordReviewState & {
        draftId?: string;
        workDescription?: string;
      })
    | null;

  const draftId =
    routeState?.draftId ??
    sessionStorage.getItem("moaft-active-record-draft-id") ??
    "";
  const useMock = !draftId && !routeState;
  const initialResultFile = routeState?.recordInfo?.finalResultFile;
  const initialFinalResultPreviewRef = useRef("");
  const initialSteps: EditableStep[] = (routeState?.processSteps ?? []).map(
    (step) => {
      const candidate = routeState?.selectedResultsByStep?.[step.id];

      return {
        ...step,
        title: limitName(step.title),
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

  const mockEditableSteps: EditableStep[] = MOCK_PROCESS_RECORD.steps
    .filter((s) => !s.isFinal)
    .map((s) => ({ ...s, title: limitName(s.title), image: s.image ?? "", promptCards: s.promptCards ?? [] }));

  // 이전 화면에서 분석 단계가 전달되지 않은 경우 새 작업 단계 하나를 준비
  const [editableSteps, setEditableSteps] = useState<EditableStep[]>(() =>
    useMock
      ? mockEditableSteps
      : orderedSteps.length > 0
        ? orderedSteps
        : [{ id: "step-1", title: "", tool: [], image: "", promptCards: [] }],
  );

  const mockFinalStep = MOCK_PROCESS_RECORD.steps.find((s) => s.isFinal);

  // 편집할 단계와 제목·유형·카테고리·해시태그
  const [steps, setSteps] = useState<EditableStep[]>(() => [
    {
      id: "final",
      title: "최종 결과물",
      tool: [],
      image: useMock ? (mockFinalStep?.image ?? "") : "",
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
  const [title, setTitle] = useState(
    limitName(useMock ? MOCK_PROCESS_RECORD.title : (routeState?.recordInfo?.title ?? "")),
  );
  const [workDescription, setWorkDescription] = useState(routeState?.workDescription ?? "");
  const [activeSection, setActiveSection] = useState<"info" | "steps">("info");
  const sidebarScrollRef = useRef<HTMLDivElement>(null);
  const stepSectionRef = useRef<HTMLElement>(null);
  const [type, setType] = useState(
    useMock ? MOCK_PROCESS_RECORD.type : (routeState?.recordInfo?.type ?? ""),
  );
  const [category, setCategory] = useState(
    useMock ? MOCK_PROCESS_RECORD.category : (routeState?.recordInfo?.category ?? ""),
  );
  const [hashtags, setHashtags] = useState(
    useMock ? MOCK_PROCESS_RECORD.hashtags : (routeState?.recordInfo?.hashtags ?? []),
  );
  // 해시태그 추천 창과 단계 추가 메뉴
  const [isHashtagModalOpen, setIsHashtagModalOpen] = useState(false);
  const [isPromptMenuOpen, setIsPromptMenuOpen] = useState(false);
  const [fileUploadError, setFileUploadError] = useState("");
  const [activeStepId, setActiveStepId] = useState<string | null>(null);
  // 임시저장 상태와 화면 이탈 확인 창
  const [isExitDialogOpen, setIsExitDialogOpen] = useState(false);
  const [isDraftSaveOpen, setIsDraftSaveOpen] = useState(false);
  const [draftTitle, setDraftTitle] = useState("");
  const [shouldLeaveAfterSave, setShouldLeaveAfterSave] = useState(false);
  const [hasAttemptedNext, setHasAttemptedNext] = useState(false);
  const [checkedStepIds, setCheckedStepIds] = useState<Set<string>>(() => new Set());
  const [saveStatus, setSaveStatus] = useState<"saving" | "saved" | null>(null);
  const [savedAtText, setSavedAtText] = useState("");
  const [isDraftReady, setIsDraftReady] = useState(false);
  const [draftLoadFailed, setDraftLoadFailed] = useState(false);
  const [draftLoadAttempt, setDraftLoadAttempt] = useState(0);
  const [restoredDraft, setRestoredDraft] = useState<SavedEditDraft>();
  const [storedRecordInfo, setStoredRecordInfo] =
    useState<ProcessRecordReviewState["recordInfo"]>();
  // 뒤로가기: 임시저장 여부 확인 / 기록 정리하기 탭: 기록 정리로 돌아갈지 확인
  const [exitDialogType, setExitDialogType] = useState<"exit" | "backToOrganize">("exit");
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
        workDescription,
        type,
        category,
        hashtags,
        selectedStepId,
        initialEditableSteps: editableSteps,
        steps: savedSteps,
      }));
    },
    [
      draftId,
      originalInput,
      title,
      workDescription,
      type,
      category,
      hashtags,
      selectedStepId,
      editableSteps,
      steps,
    ],
  );

  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrlsRef = useRef(new Set<string>());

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

  const markStepChecked = (id: string) => {
    if (!id) return;
    setCheckedStepIds((current) => current.has(id) ? current : new Set([...current, id]));
  };

  const showStepEmptyMark = (step: EditableStep) =>
    !step.isFinal && checkedStepIds.has(step.id) &&
    (!step.title.trim() || !hasPrompt || step.promptCards.some((card) =>
      card.type === "prompt" ? !card.prompt?.trim() : !card.description.trim(),
    ));

  const selectStep = (id: string) => {
    if (id !== selectedStepId) markStepChecked(selectedStepId);
    setSelectedStepId(id);
  };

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

        // 미리보기에서 돌아왔거나 저장된 기록을 다시 열어도 최초 분석 결과로 초기화한다.
        if (!routeState?.processSteps && data.initialEditableSteps) {
          setEditableSteps(data.initialEditableSteps);
        }

        // 입력 화면에서 결과물을 교체한 경우에만 저장된 최종 결과물을 갱신한다.
        const input = routeState?.recordInfo;
        const savedInput = data.recordInfo ?? data.reviewState?.recordInfo;
        const resultChanged = input && (
          input.finalResultText !== savedInput?.finalResultText ||
          input.finalResultUrl !== savedInput?.finalResultUrl ||
          input.finalResultFileId !== savedInput?.finalResultFileId
        );
        const restoredType = resultChanged ? input.type ?? data.type : data.type;
        const restoredSteps = data.steps.map((step) => {
          if (step.isFinal && resultChanged) {
            return {
              ...step,
              image: initialFinalResultPreviewRef.current,
              file: input.finalResultFile,
              finalResultText: input.finalResultText,
              finalResultUrl: input.finalResultUrl,
            };
          }
          const restoredStep = { ...step, title: limitName(step.title) };
          if (!step.file) return restoredStep;

          const image = URL.createObjectURL(step.file);
          previewUrlsRef.current.add(image);

          return { ...restoredStep, image };
        });
        const restoredTitle = limitName(data.title);

        setRestoredDraft({ ...data, title: restoredTitle, steps: restoredSteps });
        setDraftTitle(data.draftTitle ?? "");
        setTitle(restoredTitle);
        setWorkDescription(data.workDescription ?? "");
        setType(restoredType);
        setCategory(
          restoredType === data.type || categoryOptionsByType[restoredType]?.includes(data.category)
            ? data.category
            : "",
        );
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
  }, [draftId, draftLoadAttempt, routeState?.recordInfo, routeState?.processSteps]);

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
    markStepChecked(selectedStepId);
    setSteps((currentSteps) =>
      currentSteps.map((step) =>
        step.id === selectedStepId ? { ...step, title: value } : step,
      ),
    );
  };

  const handleStepToolsChange = (value: string[]) => {
    markStepChecked(selectedStepId);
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

    markStepChecked(selectedStepId);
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
    setIsHashtagModalOpen(true);
  };

  const handleRegisterHashtags = (nextHashtags: string[]) => {
    setHashtags(nextHashtags);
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
    selectStep(newStep.id);
  };

  const handleRequestExit = (type: "exit" | "backToOrganize") => {
    setExitDialogType(type);
    setIsExitDialogOpen(true);
  };

  const handleCloseExitDialog = () => {
    setIsExitDialogOpen(false);
  };

  const handleBackToOrganize = () => handleRequestExit("backToOrganize");

  const handleSaveAndExit = () => {
    setIsExitDialogOpen(false);
    setShouldLeaveAfterSave(true);
    setIsDraftSaveOpen(true);
  };

  // 마지막 임시저장 이후 작성한 내용은 버림 (임시저장한 적이 없으면 기록 삭제)
  const handleLeaveWithoutSaving = () => {
    setIsExitDialogOpen(false);
    navigate(ROUTES.home);
    if (draftId) void discardRecordDraft(draftId);
  };

  const handleConfirmBackToOrganize = async () => {
    if (draftId && location.pathname === ROUTES.process.edit) {
      try {
        await updateRecordDraft(draftId, (current) => {
          if (current.isCompleted) return undefined;
          const next = { ...current };
          for (const key of ["title", "workDescription", "type", "category", "hashtags", "steps", "selectedStepId", "initialEditableSteps"]) {
            delete next[key];
          }
          return next;
        });
      } catch (error) {
        console.error("편집 내용을 정리하지 못했어요.", error);
        return;
      }
      setIsExitDialogOpen(false);
      navigate(ROUTES.process.inputWithDraft(draftId));
      return;
    }

    handleLeaveWithoutSaving();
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
  const handleDraftSave = async (title: string) => {
    if (!isDraftReady || !draftId) throw new Error("임시저장 ID가 없습니다.");
    const shouldNavigateAfterSave = shouldLeaveAfterSave;

    setSaveStatus("saving");

    try {
      await persistEdit(title);
      await commitRecordDraft(draftId);
    } catch (error) {
      setSaveStatus(null);
      setSavedAtText("");
      throw error;
    }

    setSaveStatus("saved");
    setSavedAtText("마지막 저장: 방금");
    setDraftTitle(title);
    setIsDraftSaveOpen(false);
    setShouldLeaveAfterSave(false);

    if (shouldNavigateAfterSave) navigate(ROUTES.home);
  };

  const handlePromptCardChange = (
    cardId: string,
    field: "description" | "prompt",
    value: string,
  ) => {
    markStepChecked(selectedStepId);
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
    markStepChecked(selectedStepId);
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
    markStepChecked(selectedStepId);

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

  const resetTitle = limitName(originalInput?.title ??
    (originalInput ? "" : (restoredDraft?.title ?? "")));
  const resetWorkDescription = originalInput && location.pathname === ROUTES.process.edit
    ? ""
    : (restoredDraft?.workDescription ?? routeState?.workDescription ?? "");
  const resetType = originalInput?.type ?? restoredDraft?.type ?? "";
  const resetCategory = originalInput
    ? (originalInput.category ?? "")
    : (restoredDraft?.category ?? "");
  const resetHashtags = originalInput
    ? (originalInput.hashtags ?? [])
    : (restoredDraft?.hashtags ?? []);
  const hasOriginalResult = Boolean(
    originalInput &&
    (originalInput.finalResultFile ||
      originalInput.finalResultText !== undefined ||
      originalInput.finalResultUrl !== undefined),
  );
  const resetFinalStep: EditableStep = hasOriginalResult
    ? {
        id: "final",
        title: "최종 결과물",
        tool: [],
        image: "",
        promptCards: [],
        isFinal: true,
        file: originalInput?.finalResultFile,
        finalResultText: originalInput?.finalResultText,
        finalResultUrl: originalInput?.finalResultUrl,
      }
    : (restoredDraft?.steps.find((step) => step.isFinal) ?? {
      id: "final",
      title: "최종 결과물",
      tool: [],
      image: "",
      promptCards: [],
      isFinal: true,
    });

  const handleReset = () => {
    setTitle(resetTitle);
    setWorkDescription(resetWorkDescription);
    setType(resetType);
    setCategory(resetCategory);
    setHashtags(resetHashtags);
    setHasAttemptedNext(false);
    setCheckedStepIds(new Set());
    setFileUploadError("");
    setIsPromptMenuOpen(false);
    let result = resetFinalStep;
    if (hasOriginalResult && result.file) {
      const image = initialFinalResultPreviewRef.current || URL.createObjectURL(result.file);
      previewUrlsRef.current.add(image);
      result = { ...result, image };
    }
    setSteps([result, ...editableSteps]);
    setSelectedStepId(editableSteps[0]?.id ?? "final");
  };

  // 필수 입력을 확인한 뒤 공개·복제 설정 화면에 편집 내용과 저장 ID를 전달
  // 현재는 브라우저 저장소에 먼저 기록하며, 최종 기록 생성 기능은 설정 화면에서 처리
  const handleNext = async () => {
    if (!isDraftReady) return;
    setHasAttemptedNext(true);
    setCheckedStepIds(new Set(processSteps.map((step) => step.id)));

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

    navigate(ROUTES.process.settings, {
      state: {
        ...(routeState ?? {}),
        draftId,
        recordInfo: originalInput,
        draftTitle: draftTitle.trim() || title.trim() || "무제",
        title,
        workDescription,
        type,
        category,
        hashtags,
        steps,
      },
    });
  };

  // ===== 화면 렌더링: 기본정보/단계 편집, 결과물/프롬프트, 등록 모달 =====
  const isCreationEdit = location.pathname === ROUTES.process.edit;
  const isManual = originalInput?.method === "manual";
  const showReset = isCreationEdit && isDraftReady && (
    (isManual ? title.trim() : title) !== resetTitle ||
    workDescription !== resetWorkDescription ||
    type !== resetType ||
    category !== resetCategory ||
    JSON.stringify(hashtags) !== JSON.stringify(resetHashtags) ||
    JSON.stringify(getResetComparisonSteps(steps, isManual)) !==
      JSON.stringify(getResetComparisonSteps([resetFinalStep, ...editableSteps], isManual))
  );

  return (
    <div className="flex h-dvh overflow-hidden bg-surface-subtle">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <Header
          type="record"
          breadcrumbType="step2"
          onBackClick={() => handleRequestExit("exit")}
          onSaveClick={handleOpenDraftSave}
          saveStatus={saveStatus}
          savedAtText={savedAtText}
          onStep1Click={handleBackToOrganize}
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
            <div className="shrink-0 bg-surface-light px-moaft-padding-xl pt-moaft-padding-xxl pb-moaft-padding-s">
              <div className="flex items-start justify-between gap-moaft-gap-s">
                <div className="flex flex-col gap-moaft-gap-s">
                  <h2 className="typo-ko-headline-semibold text-fg-neutral-title">
                    전체 편집
                  </h2>
                  <p className="typo-ko-body-regular text-fg-neutral-caption">
                    단계별로 작업 내용을 정리해주세요
                  </p>
                </div>
                {showReset && (
                  <div className="shrink-0 [&_button>span:first-child]:text-fg-neutral-caption">
                    <TextButton
                      label="초기화"
                      trailingIcon={<img src={iconReset} alt="" />}
                      onClick={handleReset}
                    />
                  </div>
                )}
              </div>

              <nav aria-label="편집 영역" className="mt-moaft-gap-m flex gap-moaft-gap-xs py-moaft-padding-xs">
                {([
                  ["info", "작업 정보"],
                  ["steps", "제작 과정"],
                ] as const).map(([section, label]) => (
                  <button
                    key={section}
                    type="button"
                    aria-pressed={activeSection === section}
                    className={`h-10 rounded-moaft-full px-moaft-padding-l typo-ko-body-medium ${activeSection === section ? "bg-fill-tertiary-default text-fg-neutral-inverse" : "bg-surface-light text-fg-neutral-description"}`}
                    onClick={() => {
                      const container = sidebarScrollRef.current;
                      const target = stepSectionRef.current;
                      if (!container || !target) return;
                      container.scrollTo({
                        top: section === "info" ? 0 : container.scrollTop + target.getBoundingClientRect().top - container.getBoundingClientRect().top - 40,
                        behavior: "instant",
                      });
                      setActiveSection(section);
                    }}
                  >
                    {label}
                  </button>
                ))}
              </nav>
            </div>

            <div
              ref={sidebarScrollRef}
              data-lenis-prevent-wheel
              className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain px-moaft-padding-xl pb-moaft-padding-l pt-moaft-padding-m"
              onScroll={(event) => {
                const target = stepSectionRef.current;
                if (!target) return;
                const container = event.currentTarget;
                setActiveSection(container.scrollTop > 0 && target.getBoundingClientRect().top <= container.getBoundingClientRect().top + 41 ? "steps" : "info");
              }}
            >
              <section className="flex flex-col gap-[24px]">
                <TextField
                  id="record-title"
                  label="작업 제목"
                  placeholder="제목을 입력해주세요"
                  value={title}
                  onChange={setTitle}
                  maxLength={NAME_MAX_LENGTH}
                  showCaption
                  errorMessage={titleError}
                />

                <TextArea
                  id="work-description"
                  label="작업 설명"
                  placeholder="간략한 설명을 작성해보세요"
                  value={workDescription}
                  onChange={setWorkDescription}
                  maxLength={200}
                  showCaption={false}
                  className="[&_textarea]:min-h-[160px] [&_label]:text-fg-neutral-description [&_span]:text-fg-neutral-caption"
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
                    placeholder="선택"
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

              </section>

              <section ref={stepSectionRef} className="mt-[40px] flex min-h-full flex-col gap-moaft-gap-m">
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
                        showEmptyMark={showStepEmptyMark(step)}
                        onSelect={() => selectStep(step.id)}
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
                        showEmptyMark={showStepEmptyMark(activeStep)}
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
            </div>

            <div className="flex flex-col gap-moaft-gap-s bg-surface-light px-moaft-padding-xl pb-moaft-padding-xxl pt-moaft-padding-m">
              {formError && (
                <p className="typo-ko-caption-medium text-center text-fg-system-strong">
                  {formError}
                </p>
              )}

              <div className="flex gap-moaft-gap-s">
                <ActionButton
                  label={isCreationEdit ? "이전" : "초기화"}
                  variant="tertiary"
                  fullWidth
                  onClick={isCreationEdit ? handleBackToOrganize : handleReset}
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
            className="min-h-0 min-w-0 flex-1 overflow-y-auto px-moaft-padding-xxl py-moaft-padding-xxl"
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
                  <div className="mb-moaft-gap-l grid grid-cols-[280px_minmax(0,1fr)] gap-[12px]">
                    <Combobox
                      label="사용 도구"
                      placeholder="ai 이름 입력"
                      options={toolOptions}
                      selection="multiple"
                      value={selectedStep.tool}
                      onChange={handleStepToolsChange}
                      showCaption={false}
                      freeEntry
                    />

                    <TextField
                      id="step-name"
                      label="단계 이름"
                      placeholder="텍스트를 입력해주세요"
                      value={selectedStep.title}
                      onChange={handleStepTitleChange}
                      maxLength={NAME_MAX_LENGTH}
                      showCaption
                      errorMessage={selectedStepTitleError}
                    />
                  </div>
                )}

                {selectedStep.isFinal && (
                  <StepHeader mode="view" titleValue="최종 결과물" showNumber={false} models={[]} className="mb-moaft-gap-l" />
                )}

                <div className={selectedStep.isFinal ? "w-full" : "grid grid-cols-[minmax(0,1fr)_500px] items-start gap-moaft-gap-l"}>
                  <section className="flex min-w-0 flex-col gap-moaft-gap-m">
                    {!selectedStep.isFinal && (
                      <h3 className="typo-ko-label-2-regular text-fg-neutral-caption">
                        {selectedStep.file || selectedStep.image ? "단계별 결과물" : "결과물"}
                      </h3>
                    )}

                    <div className={selectedStep.isFinal ? "relative aspect-[976/581] w-full" : "relative h-[540px] w-full"}>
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

                  {!selectedStep.isFinal && (
                    <section className="flex w-[500px] flex-col gap-moaft-gap-m">
                      <div className="flex items-center justify-between gap-moaft-gap-m">
                        <h3 className="typo-ko-label-2-regular text-fg-neutral-caption">
                          프롬프트 및 설명
                        </h3>
                        {selectedStep.promptCards.length > 1 && (
                          <p className="typo-ko-label-2-regular text-fg-primary-assistive">
                            드래그해서 순서를 바꿀 수 있어요
                          </p>
                        )}
                      </div>
                      <DragDropProvider
                        key={selectedStep.id}
                        // 높이가 다른 카드도 드롭할 때까지 각자의 위치를 유지한다.
                        onDragOver={(event) => event.preventDefault()}
                        onDragEnd={({ canceled, operation }) => {
                          const { source, target } = operation;
                          if (canceled || !isSortable(source) || !isSortable(target)) {
                            return;
                          }
                          const initialIndex = source.initialIndex;
                          const index = target.index;
                          if (initialIndex === index) return;

                          setSteps((currentSteps) =>
                            currentSteps.map((step) => {
                              if (step.id !== selectedStep.id) return step;
                              const promptCards = [...step.promptCards];
                              const [moved] = promptCards.splice(initialIndex, 1);
                              if (moved?.id !== source.id) return step;
                              promptCards.splice(index, 0, moved);
                              return { ...step, promptCards };
                            }),
                          );
                        }}
                      >
                        <div className="flex flex-col gap-moaft-gap-m">
                          {selectedStep.promptCards.map((card, index) => (
                            <SortablePromptCard
                              key={card.id}
                              card={card}
                              index={index}
                              disabled={selectedStep.promptCards.length < 2}
                              onChange={handlePromptCardChange}
                              onDelete={handleDeletePromptCard}
                            />
                          ))}
                        </div>
                      </DragDropProvider>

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
                    </section>
                  )}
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
      {isExitDialogOpen &&
        (exitDialogType === "exit" ? (
          <ExitDialog
            onSaveAndExit={handleSaveAndExit}
            onLeaveWithoutSaving={handleLeaveWithoutSaving}
            onClose={handleCloseExitDialog}
            saveDisabled={!isDraftReady}
          />
        ) : (
          <Dialog
            type="confirm"
            title="기록 정리로 돌아가시겠어요?"
            description="기록 정리로 돌아가면 현재 내용 편집 단계에서의 수정사항은 반영되지 않아요."
            primaryLabel="실행하기"
            onPrimaryClick={() => void handleConfirmBackToOrganize()}
            onClose={handleCloseExitDialog}
          />
        ))}

      {/* 임시저장 모달 */}
      {isDraftSaveOpen && (
        <DraftSaveModal
          initialTitle={draftTitle}
          onSave={handleDraftSave}
          onClose={handleCloseDraftSave}
          saveDisabled={!isDraftReady}
        />
      )}

      {/* 해시태그 등록 모달 */}
      <HashtagModal
        open={isHashtagModalOpen}
        confirmedHashtags={hashtags}
        suggestions={MOCK_HASHTAG_SUGGESTIONS}
        onConfirm={handleRegisterHashtags}
        onClose={handleCloseHashtagModal}
      />
    </div>
  );
}
