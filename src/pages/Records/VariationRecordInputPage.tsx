import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import Header from "../../components/layout/Header";
import DraftSaveModal from "../../components/record/modals/DraftSaveModal";
import ExitDialog from "../../components/record/modals/ExitDialog";
import ActionButton from "../../components/ui/ActionButton";
import TextButton from "../../components/ui/TextButton";
import TextField from "../../components/ui/TextField";
import FilterChip from "../../components/ui/FilterChip";
import FilePreviewCard from "../../components/record/cards/FilePreviewCard";
import UploadZone from "../../components/record/UploadZone";
import Menu from "../../components/ui/Menu";
import MenuItem from "../../components/ui/MenuItem";
import AiMaterialInputModal from "../../components/record/modals/AiMaterialInputModal";
import ResultAddMenu from "../../components/record/ResultAddMenu";
import RecordStartActions from "../../components/record/RecordStartActions";
import type { ResultAddType } from "../../components/record/ResultAddMenu";
import { isWebUrl } from "../../utils/isWebUrl";
import AiRecordList from "../../components/record/AiRecordList";
import type { AiRecord, AiRecordType } from "../../components/record/AiRecordList";
import RecordReferenceModal from "../../components/record/modals/RecordReferenceModal";
import type { ReferenceRecord } from "../../components/record/modals/RecordReferenceModal";

import problemVisual from "../../assets/landing/problem-visual.png";
import iconDown from "../../assets/icons/IconDown.svg";
import iconPlus from "../../assets/icons/IconPlus.svg";
import iconFile from "../../assets/icons/IconFile.svg";
import iconLink from "../../assets/icons/IconLink.svg";
import iconText from "../../assets/icons/IconText.svg";
import iconSearch from "../../assets/icons/IconSearch.svg";
import Toast from "../../components/ui/Toast";
import textPlaceholder from "../../assets/records/text_placeholder.png";
import linkPlaceholder from "../../assets/records/link_placeholder.png";
import filePlaceholder from "../../assets/records/file_placeholder.png";
import { ROUTES } from "../../routes";
import { useAutoSave } from "../../hooks/useAutoSave";
import { useRecordInputReset } from "../../hooks/useRecordInputReset";
import { MOCK_ANALYSIS_RESULT, MOCK_RECENT_REFERENCE_RECORDS } from "../../mocks/common";
import { createMockVariationAnalysis } from "../../mocks/variationRecord";
import {
  loadVariationDraft,
  createVariationTextResult,
  getVariationResultType,
  MAX_VARIATIONS,
  MIN_VARIATIONS,
  saveVariationDraft,
  setActiveVariationDraftId,
} from "../../utils/variationDraft";
import { commitRecordDraft, discardRecordDraft } from "../../utils/recordDraftDB";
import { ALLOWED_FILE_ACCEPT } from "../../constants/allowedFileTypes";

const PREVIEW_LIMIT = 6;

type AnalysisStatus = "idle" | "processing" | "failed" | "completed";

const analysisMessages = [
  "한국어 대화를 분석하는 중",
  "사용한 도구를 정리하는 중",
  "작업 단계를 정리하는 중",
];


type OrganizeMode = "ai" | "manual";


type UploadedFile = {
  id: string;
  file: File;
  previewSrc: string;
};

// [추가하기] 메뉴로 넣은 텍스트·링크 결과물은 이 형식의 파일로 만들어 올린 파일과 함께 보관
const TEXT_RESULT_TYPE = "text/plain";
const LINK_RESULT_TYPE = "text/uri-list";

function createVideoThumbnail(file: File): Promise<string> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;

    const cleanup = () => URL.revokeObjectURL(url);

    video.addEventListener("error", () => { cleanup(); resolve(filePlaceholder); }, { once: true });
    video.addEventListener("loadedmetadata", () => {
      video.currentTime = Math.min(1, video.duration / 2);
    }, { once: true });
    video.addEventListener("seeked", () => {
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext("2d")?.drawImage(video, 0, 0);
      cleanup();
      resolve(canvas.toDataURL("image/jpeg", 0.8));
    }, { once: true });

    video.src = url;
    video.load();
  });
}

async function createPreviewSrc(file: File): Promise<string> {
  if (file.type === TEXT_RESULT_TYPE) return textPlaceholder;
  if (file.type === LINK_RESULT_TYPE) return linkPlaceholder;
  if (file.type.startsWith("video/")) return createVideoThumbnail(file);
  if (!file.type.startsWith("image/")) return filePlaceholder;
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.readAsDataURL(file);
  });
}

export default function VariationRecordInputPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // 이 기록의 ID. 주소에 남겨 두어 뒤로 돌아왔을 때 입력한 내용을 다시 불러옴
  const [draftId] = useState(
    () => searchParams.get("draftId") ?? crypto.randomUUID(),
  );

  useEffect(() => {
    if (searchParams.get("draftId") !== draftId) {
      const next = new URLSearchParams(searchParams);
      next.set("draftId", draftId);
      setSearchParams(next, { replace: true });
    }
    setActiveVariationDraftId(draftId);
  }, [draftId, searchParams, setSearchParams]);

  const [{ files: uploadedFiles, notice: resultNotice }, setUploads] = useState<{
    files: UploadedFile[];
    notice: string;
  }>({ files: [], notice: "" });
  const [showAllFiles, setShowAllFiles] = useState(false);
  const [organizeMode, setOrganizeMode] = useState<OrganizeMode | null>(null);
  const [aiSummary, setAiSummary] = useState("");
  const [aiRecords, setAiRecords] = useState<AiRecord[]>([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // 결과물 [추가하기] 메뉴에서 고른 텍스트·링크 입력 모달
  const [resultAddType, setResultAddType] = useState<ResultAddType | null>(null);
  const [activeModal, setActiveModal] = useState<"text" | "link" | "reference" | null>(null);
  const [isDraftLoaded, setIsDraftLoaded] = useState(false);
  const [analysisStatus, setAnalysisStatus] = useState<AnalysisStatus>("idle");
  const [analysisMessageIndex, setAnalysisMessageIndex] = useState(0);

  // 저장해 둔 입력 내용이 있으면 불러오기
  useEffect(() => {
    let cancelled = false;
    loadVariationDraft(draftId)
      .then(async (draft) => {
        const input = draft?.inputState;
        if (cancelled || !input) return;
        const restoredFiles = await Promise.all(
          input.files.map(async (file) => ({
            id: crypto.randomUUID(),
            file,
            previewSrc: await createPreviewSrc(file),
          })),
        );
        if (cancelled) return;
        setUploads({ files: restoredFiles, notice: "" });
        setOrganizeMode(input.organizeMode);
        setAiSummary(input.aiSummary);
        setAiRecords(input.aiRecords ?? []);
      })
      .catch((error) => console.error("입력 내용을 불러오지 못했어요.", error))
      .finally(() => {
        if (!cancelled) setIsDraftLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [draftId]);

  const addMenuRef = useRef<HTMLDivElement>(null);
  const resultFileInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const menuDropdownRef = useRef<HTMLDivElement>(null);
  const uploadGeneration = useRef(0);

  const hasFiles = uploadedFiles.length > 0;
  const resultType = getVariationResultType(uploadedFiles[0]?.file);
  const isBelowMin = hasFiles && uploadedFiles.length < MIN_VARIATIONS;
  const isNearLimit = uploadedFiles.length >= MAX_VARIATIONS;
  const displayedFiles = showAllFiles
    ? uploadedFiles
    : uploadedFiles.slice(0, PREVIEW_LIMIT);

  // [시작하기] 활성화 조건: 결과물 등록 +
  // - 직접 정리하기: 고르면 바로 활성화
  // - AI와 함께 정리하기: AI 사용 기록이 1개 이상 있어야 활성화
  const hasValidFiles =
    uploadedFiles.length >= MIN_VARIATIONS &&
    uploadedFiles.length <= MAX_VARIATIONS &&
    uploadedFiles.every(({ file }) => file.size > 0 && getVariationResultType(file) === resultType);
  const canStart =
    hasValidFiles &&
    (organizeMode === "manual" ||
      (organizeMode === "ai" && uploadedFiles.length >= MIN_VARIATIONS && aiRecords.length > 0));

  const handleFilesSelect = useCallback(async (files: File[]) => {
    const type = getVariationResultType(files[0]);
    if (files.some((file) => !file.size || getVariationResultType(file) !== type)) {
      setUploads((current) => ({
        ...current,
        notice: "내용이 있는 같은 유형의 결과물만 등록할 수 있어요.",
      }));
      return;
    }
    if (uploadedFiles.length > 0 && type !== getVariationResultType(uploadedFiles[0].file)) {
      setWarningToast("다른 형식의 파일이 포함되어 있어요");
      return;
    }
    const generation = uploadGeneration.current;
    const newUploads = await Promise.all(
      files.slice(0, MAX_VARIATIONS).map(async (file) => ({
        id: crypto.randomUUID(),
        file,
        previewSrc: await createPreviewSrc(file),
      })),
    );
    if (generation !== uploadGeneration.current) return;
    setUploads((current) => {
      const remaining = Math.max(0, MAX_VARIATIONS - current.files.length);
      return {
        files: [...current.files, ...newUploads.slice(0, remaining)],
        notice: files.length > remaining ? "10개를 초과한 결과물은 등록하지 않았어요." : "",
      };
    });
  }, [uploadedFiles]);

  // 텍스트·링크 결과물을 파일로 만들어 결과물 목록에 추가
  const handleAddResult = (type: ResultAddType, value: string) => {
    void handleFilesSelect([createVariationTextResult(type, value)]);
    setResultAddType(null);
  };

  const handleRemoveFile = (id: string) => {
    setUploads((current) => ({ files: current.files.filter((file) => file.id !== id), notice: "" }));
    if (uploadedFiles.length - 1 <= PREVIEW_LIMIT) {
      setShowAllFiles(false);
    }
  };

  const { resetInput, saveSignal } = useRecordInputReset(draftId);
  const handleResetInput = async () => {
    await resetInput();
    uploadGeneration.current += 1;
    setUploads({ files: [], notice: "" });
    setShowAllFiles(false);
    setOrganizeMode(null);
    setAiSummary("");
    setAiRecords([]);
    setIsMenuOpen(false);
  };

  const handleAddAiRecord = (
    type: AiRecordType,
    name: string,
    fileType: string,
    thumbnailSrc?: string,
  ) => {
    setAiRecords((current) => [
      ...current,
      { id: crypto.randomUUID(), type, name, fileType, thumbnailSrc },
    ]);
    setIsMenuOpen(false);
  };

  const handleRemoveAiRecord = (id: string) => {
    setAiRecords((current) => current.filter((r) => r.id !== id));
  };

  const handleCloseModal = () => setActiveModal(null);

  const handleReferenceConfirm = (selected: ReferenceRecord[]) => {
    selected.forEach((record) => {
      handleAddAiRecord("reference", record.title, "참조", record.thumbnailSrc);
    });
    setActiveModal(null);
  };

  const getInputState = useCallback(
    () => ({
      organizeMode,
      aiSummary,
      aiRecords,
      files: uploadedFiles.map((upload) => upload.file),
    }),
    [organizeMode, aiSummary, aiRecords, uploadedFiles],
  );

  // 입력 자동저장 (입력이 멈추고 2초 뒤). [임시저장]을 누르면 바로 저장
  const saveInput = useCallback(
    () => saveVariationDraft(draftId, { inputState: getInputState() }, saveSignal),
    [draftId, getInputState, saveSignal],
  );
  const { saveStatus, savedAtText, saveNow } = useAutoSave(
    saveInput,
    isDraftLoaded && analysisStatus === "idle",
    saveSignal,
  );
  // 임시저장 모달에 채워 둘 작업 제목. null이면 모달이 닫힌 상태
  const [draftSaveTitle, setDraftSaveTitle] = useState<string | null>(null);
  const [isExitDialogOpen, setIsExitDialogOpen] = useState(false);
  const [leaveAfterSave, setLeaveAfterSave] = useState(false); // 임시저장을 마치면 홈으로 나갈지
  const [warningToast, setWarningToast] = useState<string | null>(null);

  // [임시저장] 클릭: 이전에 임시저장한 제목을 불러와 모달 열기
  // leaveAfter: 이탈 확인 모달의 [임시저장하고 나가기]로 열었으면 true
  const openDraftSave = async (leaveAfter = false) => {
    if (!draftId) return;
    setLeaveAfterSave(leaveAfter);
    const draft = await loadVariationDraft(draftId).catch(() => null);
    setDraftSaveTitle(draft?.draftTitle ?? "");
  };

  // 임시저장 모달의 [저장]: 지금 화면 값과 작업 제목을 함께 저장
  // [API 연결] 서버 임시저장 API로 교체합니다.
  const handleDraftSave = async (title: string) => {
    if (!draftId || !(await saveNow())) throw new Error("화면 값을 저장하지 못했어요.");
    await saveVariationDraft(draftId, { draftTitle: title });
    await commitRecordDraft(draftId);
    setDraftSaveTitle(null);
    if (leaveAfterSave) navigate(ROUTES.home);
  };

  // [<] 작성 중인 내용을 임시저장할지 묻는 이탈 확인 모달 열기
  const handleRequestExit = () => setIsExitDialogOpen(true);

  // [임시저장하고 나가기]: 임시저장 모달로 이어지고, 저장을 마치면 홈으로 이동
  const handleSaveAndExit = () => {
    setIsExitDialogOpen(false);
    void openDraftSave(true);
  };

  // [저장하지 않고 나가기]: 마지막 임시저장 이후 작성한 내용은 버리고 홈으로 이동
  // (임시저장한 적이 없으면 기록 삭제)
  const handleLeaveWithoutSaving = () => {
    setIsExitDialogOpen(false);
    navigate(ROUTES.home);
    if (draftId) void discardRecordDraft(draftId);
  };

  // AI 분석 결과를 저장하고 기록 정리 화면으로 이동
  // [API 연결] createMockVariationAnalysis 대신 서버 분석 결과를 저장합니다.
  const goToReview = useCallback(async () => {
    const files = uploadedFiles.map((upload) => upload.file);
    const variations = createMockVariationAnalysis(files);
    await saveVariationDraft(draftId, {
      inputState: getInputState(),
      editState: {
        title: "",
        type: getVariationResultType(files[0]),
        category: "",
        hashtags: [],
        representativeId: null,
        variations,
      },
    });
    navigate(ROUTES.variation.edit);
  }, [draftId, navigate, uploadedFiles, getInputState]);

  // 올린 파일로 빈 베리에이션을 만들어 내용 편집 화면으로 바로 이동
  const goToEdit = async () => {
    const files = uploadedFiles.map((upload) => upload.file);
    await saveVariationDraft(draftId, {
      inputState: getInputState(),
      editState: {
        title: "",
        type: getVariationResultType(files[0]),
        category: "",
        hashtags: [],
        representativeId: null,
        variations: files.map((file) => ({
          id: crypto.randomUUID(),
          title: "",
          tools: [],
          imageSrc: "",
          file,
          prompt: "",
        })),
      },
    });
    navigate(ROUTES.variation.edit);
  };

  const handleStart = () => {
    if (!canStart) return;
    if (organizeMode === "manual") {
      void goToEdit();
      return;
    }
    setAnalysisMessageIndex(0);
    setAnalysisStatus("processing");
  };

  const handleDirectEdit = () => {
    void goToEdit();
  };

  const handlePlusClick = () => {
    if (resultType === "결과물 링크") {
      setResultAddType("link");
    } else if (resultType === "텍스트") {
      setResultAddType("text");
    } else {
      resultFileInputRef.current?.click();
    }
  };


  useEffect(() => {
    if (!isMenuOpen) return;

    const handleOutsideClick = (event: PointerEvent) => {
      if (
        addMenuRef.current &&
        !addMenuRef.current.contains(event.target as Node)
      ) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);
    return () => document.removeEventListener("pointerdown", handleOutsideClick);
  }, [isMenuOpen]);

  useEffect(() => {
    if (!activeModal) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") handleCloseModal();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [activeModal]);

  useEffect(() => {
    if (analysisStatus !== "processing") return;
    const timerId = window.setInterval(() => {
      setAnalysisMessageIndex(
        (current) => (current + 1) % analysisMessages.length,
      );
    }, 1000);
    return () => window.clearInterval(timerId);
  }, [analysisStatus]);

  useEffect(() => {
    if (analysisStatus !== "processing") return;
    const timeoutId = window.setTimeout(() => {
      setAnalysisStatus(MOCK_ANALYSIS_RESULT);
    }, 2500);
    return () => window.clearTimeout(timeoutId);
  }, [analysisStatus]);

  useEffect(() => {
    if (analysisStatus !== "completed") return;
    const timeoutId = window.setTimeout(() => {
      void goToReview();
    }, 1000);
    return () => window.clearTimeout(timeoutId);
  }, [analysisStatus, goToReview]);

  useEffect(() => {
    if (!warningToast) return;
    const id = window.setTimeout(() => setWarningToast(null), 3000);
    return () => window.clearTimeout(id);
  }, [warningToast]);

  return (
    <div className="relative flex h-dvh overflow-hidden bg-surface-subtle">
      {warningToast && (
        <div className="pointer-events-none fixed left-1/2 top-6 z-50 -translate-x-1/2">
          <Toast
            message={warningToast}
            leadingIcon={
              <svg width="24" height="24" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0" style={{ color: "#FFC7C2" }}>
                <path d="M8.00049 1.33325C11.6822 1.33343 14.6665 4.31845 14.6665 8.00024C14.6663 11.6819 11.6821 14.6661 8.00049 14.6663C4.3187 14.6663 1.33367 11.682 1.3335 8.00024C1.3335 4.31835 4.31859 1.33325 8.00049 1.33325ZM8.00049 10.3333C7.63254 10.3333 7.33389 10.6314 7.3335 10.9993V11.0667C7.33371 11.4347 7.63243 11.7327 8.00049 11.7327C8.36832 11.7324 8.66727 11.4345 8.66748 11.0667V10.9993C8.66709 10.6316 8.36821 10.3335 8.00049 10.3333ZM8.00049 3.99927C7.63243 3.99927 7.33372 4.29826 7.3335 4.66626V8.66626C7.3335 9.03445 7.6323 9.33325 8.00049 9.33325C8.36845 9.33299 8.66748 9.03429 8.66748 8.66626V4.66626C8.66726 4.29842 8.36832 3.99953 8.00049 3.99927Z" fill="currentColor" />
              </svg>
            }
          />
        </div>
      )}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <Header
          type="record"
          title="생성 모음 기록하기"
          breadcrumbType="step1"
          onBackClick={() => {
            if (analysisStatus === "processing") return;
            handleRequestExit();
          }}
          onSaveClick={() => void openDraftSave()}
          saveStatus={saveStatus}
          savedAtText={savedAtText}
        />

        {analysisStatus === "idle" && (
        <main
          className="min-h-0 w-full flex-1 overflow-y-auto overscroll-y-contain bg-gray-50 py-moaft-padding-xxl"
          onWheel={(event) => {
            event.currentTarget.scrollBy({ top: event.deltaY, behavior: "auto" });
          }}
        >
          <div className="mx-auto flex w-full max-w-[920px] flex-col gap-moaft-gap-xl px-moaft-padding-xxl">
            <div className="flex flex-col items-end gap-moaft-gap-xl">
              {/* ===== 결과물 업로드 섹션 ===== */}
              <section className="flex w-full flex-col gap-moaft-gap-l">
                <div className="flex items-center justify-between gap-moaft-gap-m">
                  <div className="flex min-w-0 flex-wrap items-center gap-moaft-gap-m">
                    <h2 className="flex items-center gap-moaft-gap-xs typo-ko-heading-2-semibold text-fg-neutral-title whitespace-nowrap">
                      <span>결과물 업로드</span>
                      <span>{uploadedFiles.length}</span>
                    </h2>
                    <div className="flex items-center gap-moaft-gap-xs">
                      {(isBelowMin || isNearLimit) && (
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 16 16"
                          fill="none"
                          aria-hidden="true"
                          className="size-4 shrink-0 text-fg-system-default"
                        >
                          <path
                            d="M8.00049 1.33325C11.6822 1.33343 14.6665 4.31845 14.6665 8.00024C14.6663 11.6819 11.6821 14.6661 8.00049 14.6663C4.3187 14.6663 1.33367 11.682 1.3335 8.00024C1.3335 4.31835 4.31859 1.33325 8.00049 1.33325ZM8.00049 10.3333C7.63254 10.3333 7.33389 10.6314 7.3335 10.9993V11.0667C7.33371 11.4347 7.63243 11.7327 8.00049 11.7327C8.36832 11.7324 8.66727 11.4345 8.66748 11.0667V10.9993C8.66709 10.6316 8.36821 10.3335 8.00049 10.3333ZM8.00049 3.99927C7.63243 3.99927 7.33372 4.29826 7.3335 4.66626V8.66626C7.3335 9.03445 7.6323 9.33325 8.00049 9.33325C8.36845 9.33299 8.66748 9.03429 8.66748 8.66626V4.66626C8.66726 4.29842 8.36832 3.99953 8.00049 3.99927Z"
                            fill="currentColor"
                          />
                        </svg>
                      )}
                      <p
                        className={`typo-ko-label-2-regular whitespace-nowrap ${
                          isBelowMin || isNearLimit
                            ? "text-fg-system-default"
                            : "text-fg-neutral-description"
                        }`}
                      >
                        {isBelowMin
                          ? "최소 2개를 업로드해야 해요"
                          : isNearLimit
                            ? "10개까지 업로드할 수 있어요"
                            : "최소 2개, 최대 10개까지 업로드할 수 있어요"}
                      </p>
                    </div>
                  </div>
                  {!hasFiles && (
                    <ResultAddMenu
                      disabled={false}
                      onSelect={setResultAddType}
                    />
                  )}
                  <input
                    ref={resultFileInputRef}
                    type="file"
                    multiple
                    accept={ALLOWED_FILE_ACCEPT}
                    className="hidden"
                    onChange={(event) => {
                      const files = Array.from(event.currentTarget.files ?? []);
                      event.currentTarget.value = "";
                      if (files.length) void handleFilesSelect(files);
                    }}
                  />
                </div>

                {!hasFiles ? (
                  <UploadZone multiple accept={ALLOWED_FILE_ACCEPT} onFilesSelect={handleFilesSelect} />
                ) : (
                  <div className="flex flex-col gap-moaft-gap-s">
                    <div className="flex flex-wrap items-center gap-moaft-gap-s">
                      {displayedFiles.map((item) => {
                        const fileResultType = getVariationResultType(item.file);
                        return (
                          <FilePreviewCard
                            key={item.id}
                            fileName={item.file.name}
                            fileType={item.file.type === "application/pdf" ? "PDF" : fileResultType}
                            previewSrc={item.previewSrc}
                            onRemove={() => handleRemoveFile(item.id)}
                          />
                        );
                      })}
                      {!isNearLimit && (
                        <button
                          type="button"
                          aria-label="결과물 추가"
                          onClick={handlePlusClick}
                          className="flex h-[84px] w-[280px] shrink-0 items-center justify-center rounded-moaft-m border-2 border-dashed border-border-neutral-default hover:shadow-[inset_0_0_0_9999px_var(--color-fill-state-hover)] active:shadow-[inset_0_0_0_9999px_var(--color-fill-state-pressed)]"
                        >
                          <div className="flex size-11 items-center justify-center rounded-full bg-fill-tertiary-default">
                            <img src={iconPlus} alt="" aria-hidden="true" className="size-6 brightness-0 invert" />
                          </div>
                        </button>
                      )}
                    </div>

                    {uploadedFiles.length > PREVIEW_LIMIT && (
                      <div className="flex justify-end">
                        <TextButton
                          label={showAllFiles ? "접기" : "전체보기"}
                          trailingIcon={
                            <img
                              src={iconDown}
                              alt=""
                              aria-hidden="true"
                              style={{
                                transform: showAllFiles
                                  ? "rotate(180deg)"
                                  : undefined,
                              }}
                            />
                          }
                          onClick={() => setShowAllFiles((v) => !v)}
                        />
                      </div>
                    )}
                  </div>
                )}
              </section>

              {resultNotice && <p role="status" className="w-full text-fg-neutral-description">{resultNotice}</p>}

              {/* ===== 정리 방식 섹션 ===== */}
              <section className="flex w-full flex-col gap-moaft-gap-l">
                <div className="flex flex-col gap-moaft-gap-m">
                  <div className="flex flex-wrap items-center gap-moaft-gap-m">
                    <h2 className="typo-ko-heading-2-semibold text-fg-neutral-title whitespace-nowrap">
                      정리 방식
                    </h2>
                    {organizeMode && (
                      <p className="typo-ko-label-2-regular text-fg-neutral-description">
                        {organizeMode === "ai"
                          ? "AI와의 대화기록 또는 기존 기록을 분석해서 여러 결과물을 모아드려요"
                          : "직접 결과물과 프롬프트를 대조해 입력해요"}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-moaft-gap-s">
                    <FilterChip
                      label="AI와 함께 정리하기"
                      size="L"
                      selected={organizeMode === "ai"}
                      onClick={() => setOrganizeMode(organizeMode === "ai" ? null : "ai")}
                    />
                    <FilterChip
                      label="직접 정리하기"
                      size="L"
                      selected={organizeMode === "manual"}
                      onClick={() => setOrganizeMode(organizeMode === "manual" ? null : "manual")}
                    />
                  </div>
                </div>

                {/* AI 모드 추가 필드 */}
                {organizeMode === "ai" && (
                  <div className="flex w-full max-w-[640px] flex-col gap-moaft-gap-l">
                    <TextField
                      id="ai-summary"
                      label="AI 분석용 작업 한 줄 요약 (선택)"
                      placeholder="무엇을 왜 만드셨나요?"
                      caption="작업 맥락을 알려주시면 분석 정확도를 높일 수 있어요"
                      value={aiSummary}
                      maxLength={40}
                      onChange={setAiSummary}
                    />

                    <div className="flex flex-col gap-moaft-gap-m">
                      <p className="typo-ko-label-2-medium text-fg-neutral-description">
                        AI 사용 기록
                      </p>

                      <AiRecordList
                        records={aiRecords}
                        onRemove={handleRemoveAiRecord}
                      />

                      {/* 추가하기 버튼 + 드롭다운 메뉴 */}
                      <div ref={addMenuRef} className="relative w-fit">
                        <ActionButton
                          label="추가하기"
                          variant="tertiary"
                          size="S"
                          trailingIcon={
                            <img src={iconPlus} alt="" aria-hidden="true" />
                          }
                          onClick={() => {
                            setIsMenuOpen((open) => {
                              if (!open) {
                                setTimeout(() => {
                                  menuDropdownRef.current?.scrollIntoView({
                                    block: "nearest",
                                    behavior: "smooth",
                                  });
                                }, 0);
                              }
                              return !open;
                            });
                          }}
                        />

                        {isMenuOpen && (
                          <div ref={menuDropdownRef} className="absolute left-0 top-full z-20 mt-1 min-w-[188px]">
                            <Menu>
                              <MenuItem
                                label="기존 기록 참조"
                                leadingIcon={
                                  <img src={iconSearch} alt="" className="size-5" />
                                }
                                showArrow={false}
                                onClick={() => {
                                  setIsMenuOpen(false);
                                  setActiveModal("reference");
                                }}
                              />
                              <MenuItem
                                label="기기에서 업로드"
                                leadingIcon={
                                  <img src={iconFile} alt="" className="size-5" />
                                }
                                showArrow
                                onClick={() => fileInputRef.current?.click()}
                              />
                              <MenuItem
                                label="텍스트 내용 추가"
                                leadingIcon={
                                  <img src={iconText} alt="" className="size-5" />
                                }
                                showArrow={false}
                                onClick={() => {
                                  setIsMenuOpen(false);
                                  setActiveModal("text");
                                }}
                              />
                              <MenuItem
                                label="링크 추가"
                                leadingIcon={
                                  <img src={iconLink} alt="" className="size-5" />
                                }
                                showArrow={false}
                                onClick={() => {
                                  setIsMenuOpen(false);
                                  setActiveModal("link");
                                }}
                              />
                            </Menu>
                          </div>
                        )}

                        <input
                          ref={fileInputRef}
                          type="file"
                          accept={ALLOWED_FILE_ACCEPT}
                          className="hidden"
                          onChange={(event) => {
                            const file = event.currentTarget.files?.[0];
                            event.currentTarget.value = "";
                            setIsMenuOpen(false);
                            if (!file) return;
                            handleAddAiRecord(
                              "file",
                              file.name,
                              file.name.split(".").pop()?.toUpperCase() ?? "FILE",
                            );
                          }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </section>

              <RecordStartActions
                canStart={canStart}
                canReset={isDraftLoaded && Boolean(hasFiles || organizeMode || aiSummary || aiRecords.length)}
                onStart={handleStart}
                onReset={handleResetInput}
              />
            </div>
          </div>
        </main>
        )}

        {/* AI 분석 중 */}
        {analysisStatus === "processing" && (
          <main className="flex flex-1 items-center justify-center overflow-hidden">
            <div className="flex w-90 flex-col items-center gap-moaft-gap-xl">
              <img
                src={problemVisual}
                alt=""
                aria-hidden="true"
                className="aspect-square w-full object-contain"
              />
              <div className="flex flex-col items-center gap-moaft-gap-s text-center">
                <h2 className="typo-ko-heading-1-semibold text-fg-neutral-title">
                  AI 분석 중
                  <span aria-hidden="true" className="ml-moaft-gap-xs animate-pulse">
                    ···
                  </span>
                </h2>
                <p className="typo-ko-body-regular text-fg-neutral-description">
                  {analysisMessages[analysisMessageIndex]}
                </p>
              </div>
            </div>
          </main>
        )}

        {/* 분석 실패 */}
        {analysisStatus === "failed" && (
          <main className="flex flex-1 items-center justify-center overflow-hidden">
            <div className="flex w-90 flex-col items-center gap-moaft-gap-xl">
              <img
                src={problemVisual}
                alt=""
                aria-hidden="true"
                className="aspect-square w-full object-contain"
              />
              <div className="flex flex-col items-center gap-moaft-gap-s text-center">
                <h2 className="typo-ko-heading-1-semibold text-fg-neutral-title">
                  분석에 실패했어요
                </h2>
                <p className="typo-ko-body-regular text-fg-neutral-description">
                  분석 중 문제가 발생했어요. 입력한 AI 자료는 보관되어 있어요.
                </p>
              </div>
              <div className="flex w-full flex-col gap-moaft-gap-s">
                <ActionButton
                  label="직접 편집하기"
                  variant="primary"
                  size="M"
                  fullWidth
                  onClick={handleDirectEdit}
                />
                <ActionButton
                  label="AI 분석 다시 시도하기"
                  variant="tertiary"
                  size="M"
                  fullWidth
                  onClick={() => setAnalysisStatus("processing")}
                />
              </div>
            </div>
          </main>
        )}

        {/* 분석 완료 */}
        {analysisStatus === "completed" && (
          <main className="flex flex-1 items-center justify-center overflow-hidden">
            <div className="flex w-90 flex-col items-center gap-moaft-gap-xl">
              <img
                src={problemVisual}
                alt=""
                aria-hidden="true"
                className="aspect-square w-full object-contain"
              />
              <div className="flex flex-col items-center gap-moaft-gap-s text-center">
                <h2 className="typo-ko-heading-1-semibold text-fg-neutral-title">
                  분석이 완료됐어요
                </h2>
                <p className="typo-ko-body-regular text-fg-neutral-description">
                  결과를 확인하고 편집할 수 있어요
                </p>
              </div>
            </div>
          </main>
        )}
      </div>

      {/* 텍스트 / 링크 추가 모달 */}
      {(activeModal === "text" || activeModal === "link") && (
        <AiMaterialInputModal
          type={activeModal}
          onConfirm={(value) => {
            handleAddAiRecord(
              activeModal,
              value,
              activeModal === "text" ? "TEXT" : "LINK",
            );
            setActiveModal(null);
          }}
          onClose={handleCloseModal}
        />
      )}

      {/* 결과물 텍스트·링크 추가 모달 */}
      {resultAddType && (
        <AiMaterialInputModal
          type={resultAddType}
          description={
            resultAddType === "link" ? "결과물 링크를 추가해주세요" : undefined
          }
          validate={(value) =>
            resultAddType === "link" && !isWebUrl(value)
              ? "http:// 또는 https://로 시작하는 링크를 입력해주세요."
              : ""
          }
          onConfirm={(value) => handleAddResult(resultAddType, value)}
          onClose={() => setResultAddType(null)}
        />
      )}

      {/* 기존 기록 참조 모달 */}
      {activeModal === "reference" && (
        <RecordReferenceModal
          recentRecords={MOCK_RECENT_REFERENCE_RECORDS}
          onConfirm={handleReferenceConfirm}
          onClose={handleCloseModal}
        />
      )}

      {/* 임시저장 모달 */}
      {draftSaveTitle !== null && (
        <DraftSaveModal
          initialTitle={draftSaveTitle}
          onSave={handleDraftSave}
          onClose={() => setDraftSaveTitle(null)}
        />
      )}

      {/* [<]를 눌렀을 때 표시하는 이탈 확인 모달 */}
      {isExitDialogOpen && (
        <ExitDialog
          onSaveAndExit={handleSaveAndExit}
          onLeaveWithoutSaving={handleLeaveWithoutSaving}
          onClose={() => setIsExitDialogOpen(false)}
          saveDisabled={!draftId}
        />
      )}
    </div>
  );
}
