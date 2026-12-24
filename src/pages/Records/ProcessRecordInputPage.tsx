import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type UIEvent,
} from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import ActionButton from "../../components/ui/ActionButton";
import FilterChip from "../../components/ui/FilterChip";
import TextButton from "../../components/ui/TextButton";
import TextField from "../../components/ui/TextField";
import FilePreviewCard from "../../components/record/cards/FilePreviewCard";
import Header from "../../components/layout/Header";
import DraftSaveModal from "../../components/record/modals/DraftSaveModal";
import ExitDialog from "../../components/record/modals/ExitDialog";
import UploadZone from "../../components/record/UploadZone";
import AiMaterialInputModal from "../../components/record/modals/AiMaterialInputModal";
import ResultAddMenu from "../../components/record/ResultAddMenu";
import type { ResultAddType } from "../../components/record/ResultAddMenu";
import { isWebUrl } from "../../utils/isWebUrl";
import Menu from "../../components/ui/Menu";
import MenuItem from "../../components/ui/MenuItem";
import type { AiMaterial, RecordInfo } from "../../types/recordCreation";
import {
  commitRecordDraft,
  discardRecordDraft,
  getRecordDraft,
  updateRecordDraft,
} from "../../utils/recordDraftDB";
import { MOCK_ANALYSIS_RESULT } from "../../mocks/common";
import { createVideoThumbnail } from "../../utils/createVideoThumbnail";

import iconText from "../../assets/icons/IconText.svg";
import iconLink from "../../assets/icons/IconLink.svg";
import iconPlus from "../../assets/icons/IconPlus.svg";
import iconFile from "../../assets/icons/IconFile.svg";
import iconClose from "../../assets/icons/IconClose.svg";
import filePreviewPlaceholder from "../../assets/records/file-preview-placeholder.png";
import problemVisual from "../../assets/landing/problem-visual.png";
import { ROUTES } from "../../routes";

// 작업 내용 입력 화면: 결과물, AI 분석 자료, 작업 방식을 입력
const MAX_UPLOAD_FILE_SIZE = 50 * 1024 * 1024;
const UPLOAD_FILE_SIZE_ERROR = "파일은 50MB 미만으로 업로드해주세요.";
const AI_MATERIAL_SIZE_ERROR = "AI 자료 파일은 합계 50MB 미만으로 업로드해주세요.";
// 화면 이동과 새로고침 뒤에도 같은 임시저장을 찾도록 주소와 브라우저 임시 영역에 ID를 보관
const DRAFT_ID_KEY = "moaft-active-record-draft-id";

type ResultFile = {
  id: string;
  file: File;
  previewSrc: string;
};

type SavedInputDraft = {
  draftTitle?: string;
  method?: "ai" | "manual" | null;
  workSummary?: string;
  aiMaterials?: AiMaterial[];
  resultInputMode?: "file" | "text" | "url";
  resultText?: string;
  resultUrl?: string;
  resultFiles?: Array<Pick<ResultFile, "id" | "file">>;
};
type AnalysisStatus = "idle" | "processing" | "failed" | "completed";

const materialIcons = { text: iconText, link: iconLink, image: iconFile };
const methodDescriptions = {
  ai: "AI와의 대화기록 또는 기존 기록을 분석해서 여러 결과물을 모아드려요",
  manual: "직접 결과물과 프롬프트를 대조해 입력해요",
};

const getRecordTypeFromFile = (file: File) => {
  if (file.type.startsWith("image/")) return "이미지";
  if (file.type.startsWith("video/")) return "영상";
  return "파일";
};


const analysisMessages = [
  "한국어 대화를 분석하는 중",
  "사용한 도구를 정리하는 중",
  "작업 단계를 정리하는 중",
];

export default function ProcessRecordInputPage() {
  const navigate = useNavigate();

  const [searchParams, setSearchParams] = useSearchParams();

  const [draftId] = useState(
    () => searchParams.get("draftId") ?? crypto.randomUUID(),
  );

  useEffect(() => {
    if (searchParams.get("draftId") !== draftId) {
      const nextSearchParams = new URLSearchParams(searchParams);
      nextSearchParams.set("draftId", draftId);
      setSearchParams(nextSearchParams, { replace: true });
    }

    sessionStorage.setItem(DRAFT_ID_KEY, draftId);
  }, [draftId, searchParams, setSearchParams]);

  // 작업 방식과 기본 입력 내용
  const [method, setMethod] = useState<"ai" | "manual" | null>(null);
  const [workSummary, setWorkSummary] = useState("");

  // AI 분석에 사용할 파일·텍스트·링크
  const [aiMaterials, setAiMaterials] = useState<AiMaterial[]>([]);
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);
  const [materialInputType, setMaterialInputType] = useState<
    "link" | "text" | null
  >(null);
  const [resultFiles, setResultFiles] = useState<ResultFile[]>([]);
  const [resultFileError, setResultFileError] = useState("");
  const [aiMaterialFileError, setAiMaterialFileError] = useState("");
  const [resultInputMode, setResultInputMode] = useState<
    "file" | "text" | "url"
  >("file");
  const [resultText, setResultText] = useState("");
  // 결과물 [추가하기] 메뉴에서 고른 텍스트·링크 입력 모달
  const [resultAddType, setResultAddType] = useState<ResultAddType | null>(null);
  const [resultUrl, setResultUrl] = useState("");
  const [hasAttemptedStart, setHasAttemptedStart] = useState(false);

  // 임시저장 창과 저장 상태 표시
  const [isDraftSaveOpen, setIsDraftSaveOpen] = useState(false);
  const [draftTitle, setDraftTitle] = useState("");
  const [saveStatus, setSaveStatus] = useState<"saving" | "saved" | null>(null);
  const [savedAtText, setSavedAtText] = useState("");
  const [isDraftLoaded, setIsDraftLoaded] = useState(false);
  const [draftLoadFailed, setDraftLoadFailed] = useState(false);
  const [draftLoadAttempt, setDraftLoadAttempt] = useState(0);

  // 작성 중 화면을 벗어날 때 확인 창에 필요한 상태
  const [isExitDialogOpen, setIsExitDialogOpen] = useState(false);
  const [shouldLeaveAfterSave, setShouldLeaveAfterSave] = useState(false);
  const [pendingDestination, setPendingDestination] = useState<string | null>(
    null,
  );

  const [analysisStatus, setAnalysisStatus] = useState<AnalysisStatus>("idle");
  const [analysisMessageIndex, setAnalysisMessageIndex] = useState(0);

  // 파일 입력, 메뉴, 임시 미리보기 주소를 관리하는 참조
  const fileInputRef = useRef<HTMLInputElement>(null);
  const resultFileInputRef = useRef<HTMLInputElement>(null);
  const addMenuRef = useRef<HTMLDivElement>(null);
  const resultPreviewUrlsRef = useRef<Set<string>>(new Set());
  const resultThumbnailRequestRef = useRef<string | null>(null);
  const userChangedResultFileRef = useRef(false);
  const scrollThumbRef = useRef<HTMLDivElement>(null);
  const hideScrollThumbTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(hideScrollThumbTimer.current), []);

  const handleScroll = (event: UIEvent<HTMLElement>) => {
    const thumb = scrollThumbRef.current;
    const { clientHeight, scrollHeight, scrollTop } = event.currentTarget;
    if (!thumb || scrollHeight <= clientHeight) return;

    const height = Math.max(24, (clientHeight * clientHeight) / scrollHeight);
    const progress = Math.max(0, Math.min(1, scrollTop / (scrollHeight - clientHeight)));
    thumb.style.height = `${height}px`;
    thumb.style.bottom = `${(1 - progress) * (clientHeight - height)}px`;
    thumb.style.opacity = "1";
    window.clearTimeout(hideScrollThumbTimer.current);
    hideScrollThumbTimer.current = window.setTimeout(() => {
      thumb.style.opacity = "0";
    }, 500);
  };

  // 브라우저가 만든 결과물 미리보기 주소는 더 이상 쓰지 않을 때 해제
  useEffect(() => {
    const previewUrls = resultPreviewUrlsRef.current;

    return () => {
      resultThumbnailRequestRef.current = null;
      previewUrls.forEach((url) => URL.revokeObjectURL(url));
      previewUrls.clear();
    };
  }, []);

  // 임시저장 복원: 지금은 브라우저 내부 저장소에서 입력값과 파일을 읽음
  // 서버 임시저장 기능을 연결할 때 이 부분에서 저장 ID로 데이터를 불러옴
  useEffect(() => {
    let cancelled = false;

    getRecordDraft<{ inputState?: SavedInputDraft }>(draftId)
      .then(async (saved) => {
        const data = saved?.data.inputState;
        if (cancelled || !data) return;

        setDraftTitle(data.draftTitle ?? "");
        setMethod(data.method ?? null);
        setWorkSummary(data.workSummary ?? "");
        setAiMaterials(data.aiMaterials ?? []);
        setResultInputMode(data.resultInputMode ?? "file");
        setResultText(data.resultText ?? "");
        setResultUrl(data.resultUrl ?? "");

        const restoredResultFiles = await Promise.all(
          (data.resultFiles ?? []).map(async ({ id, file }) => {
            let previewSrc = filePreviewPlaceholder;

            if (file.type.startsWith("image/")) {
              previewSrc = URL.createObjectURL(file);
            } else if (file.type.startsWith("video/")) {
              previewSrc = await createVideoThumbnail(file, filePreviewPlaceholder);
            }

            if (previewSrc !== filePreviewPlaceholder) {
              resultPreviewUrlsRef.current.add(previewSrc);
            }

            return { id, file, previewSrc };
          }),
        );

        if (cancelled) {
          restoredResultFiles.forEach(({ previewSrc }) => {
            if (previewSrc !== filePreviewPlaceholder) {
              URL.revokeObjectURL(previewSrc);
              resultPreviewUrlsRef.current.delete(previewSrc);
            }
          });
          return;
        }

        if (userChangedResultFileRef.current) {
          restoredResultFiles.forEach(({ previewSrc }) => {
            if (previewSrc !== filePreviewPlaceholder) {
              URL.revokeObjectURL(previewSrc);
              resultPreviewUrlsRef.current.delete(previewSrc);
            }
          });
          return;
        }

        setResultFiles(restoredResultFiles);
      })
      .then(() => {
        if (!cancelled) setIsDraftLoaded(true);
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

  const persistInput = useCallback(
    (title: string) =>
      updateRecordDraft(draftId, (current) => ({
        ...current,
        inputState: {
          draftTitle: title,
          method,
          workSummary,
          aiMaterials,
          resultInputMode,
          resultText,
          resultUrl,
          resultFiles: resultFiles.map(({ id, file }) => ({ id, file })),
        },
      })),
    [
      draftId,
      method,
      workSummary,
      aiMaterials,
      resultInputMode,
      resultText,
      resultUrl,
      resultFiles,
    ],
  );

  // 입력 자동저장: 지금은 브라우저 저장소에 기록. 서버 연결 시 같은 입력값을 임시저장 API에 보냄
  // 입력이 멈춘 뒤 2초 후 임시저장
  useEffect(() => {
    if (!isDraftLoaded || isExitDialogOpen || isDraftSaveOpen) return;

    const timeoutId = window.setTimeout(async () => {
      setSaveStatus("saving");

      try {
        await persistInput(draftTitle);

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
    isDraftLoaded,
    isExitDialogOpen,
    isDraftSaveOpen,
    draftTitle,
    persistInput,
  ]);

  const aiMaterialFilesSize = aiMaterials.reduce(
    (total, material) => total + (material.file?.size ?? 0),
    0,
  );

  // ===== 결과물·AI 자료 파일 관리 =====
  // 파일 선택 시 미리보기 주소를 만들고 브라우저 상태에 보관. 서버 업로드 연결 후에는 업로드한 파일 ID를 임시저장에 보관
  // 결과물 파일 업로드 및 미리보기 생성
  const handleResultFilesSelect = async (files: File[]) => {
    const file = files[0];
    if (!file) return;

    if (file.size >= MAX_UPLOAD_FILE_SIZE) {
      setResultFileError(UPLOAD_FILE_SIZE_ERROR);
      return;
    }

    setResultFileError("");
    userChangedResultFileRef.current = true;
    setResultInputMode("file");
    setResultText("");
    setResultUrl("");

    const previousFile = resultFiles[0];

    if (previousFile && previousFile.previewSrc !== filePreviewPlaceholder) {
      URL.revokeObjectURL(previousFile.previewSrc);
      resultPreviewUrlsRef.current.delete(previousFile.previewSrc);
    }

    const id = crypto.randomUUID();
    resultThumbnailRequestRef.current = id;

    let previewSrc = filePreviewPlaceholder;
    if (file.type.startsWith("image/")) {
      previewSrc = URL.createObjectURL(file);
    }

    if (previewSrc !== filePreviewPlaceholder) {
      resultPreviewUrlsRef.current.add(previewSrc);
    }

    setResultFiles([{ id, file, previewSrc }]);

    if (file.type.startsWith("video/")) {
      const videoThumbnail = await createVideoThumbnail(file, filePreviewPlaceholder);

      if (resultThumbnailRequestRef.current !== id) {
        if (videoThumbnail !== filePreviewPlaceholder) {
          URL.revokeObjectURL(videoThumbnail);
        }
        return;
      }

      if (videoThumbnail !== filePreviewPlaceholder) {
        resultPreviewUrlsRef.current.add(videoThumbnail);
        setResultFiles((current) =>
          current.map((item) =>
            item.id === id ? { ...item, previewSrc: videoThumbnail } : item,
          ),
        );
      }
    }
  };

  // 결과물 파일 유형 표시
  const getResultFileType = (file: File) => {
    const extension = file.name.split(".").pop();
    return extension ? extension.toUpperCase() : "FILE";
  };

  // 결과물 파일 삭제 및 미리보기 URL 정리
  const handleRemoveResultFile = (id: string) => {
    userChangedResultFileRef.current = true;
    setResultFileError("");

    const removedFile = resultFiles.find((item) => item.id === id);

    if (resultThumbnailRequestRef.current === id) {
      resultThumbnailRequestRef.current = null;
    }

    if (removedFile && removedFile.previewSrc !== filePreviewPlaceholder) {
      URL.revokeObjectURL(removedFile.previewSrc);
      resultPreviewUrlsRef.current.delete(removedFile.previewSrc);
    }

    setResultFiles((current) => current.filter((item) => item.id !== id));
  };

  // [추가하기] 메뉴로 넣은 텍스트·링크를 최종 결과물로 등록
  // 최종 결과물은 한 개만 등록되므로, 이미 올린 파일이 있으면 교체함
  const handleAddResult = (type: ResultAddType, value: string) => {
    resultFiles.forEach(({ id }) => handleRemoveResultFile(id));
    userChangedResultFileRef.current = true;
    setResultFileError("");
    if (type === "text") {
      setResultInputMode("text");
      setResultText(value);
      setResultUrl("");
    } else {
      setResultInputMode("url");
      setResultUrl(value);
      setResultText("");
    }
    setResultAddType(null);
  };

  // 텍스트·링크 결과물 삭제
  const handleRemoveTextResult = () => {
    setResultInputMode("file");
    setResultText("");
    setResultUrl("");
  };

  // AI 자료 입력 모달 닫기
  const closeMaterialDialog = () => {
    setMaterialInputType(null);
  };

  // AI 자료 삭제
  const handleRemoveMaterial = (id: string) => {
    setAiMaterialFileError("");
    setAiMaterials((current) =>
      current.filter((material) => material.id !== id),
    );
  };

  // 텍스트 또는 링크 자료 추가
  const handleAddMaterial = (value: string) => {
    if (!materialInputType) return;

    setAiMaterials((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        type: materialInputType,
        value,
      },
    ]);

    closeMaterialDialog();
  };

  // ===== 필수 입력 검사와 AI/직접 작성 분기 =====
  // 최종 결과물 입력값 검사와 다음 화면에 넘길 기록 정보 구성
  const hasResult =
    resultInputMode === "file"
      ? resultFiles.length > 0
      : resultInputMode === "text"
        ? Boolean(resultText.trim())
        : Boolean(resultUrl.trim());

  const finalResultInputError =
    resultFileError ||
    (resultInputMode === "file" &&
    resultFiles.some(({ file }) => file.size >= MAX_UPLOAD_FILE_SIZE)
      ? UPLOAD_FILE_SIZE_ERROR
      : hasAttemptedStart && !hasResult
        ? "최종 결과물을 업로드해주세요."
        : "");

  const isFinalResultInputValid = () => {
    if (resultInputMode === "file")
      return (
        resultFiles.length > 0 &&
        resultFiles[0].file.size < MAX_UPLOAD_FILE_SIZE
      );
    if (resultInputMode === "text") return Boolean(resultText.trim());
    return isWebUrl(resultUrl);
  };

  // [시작하기] 활성화 조건: 최종 결과물 등록 +
  // - 직접 정리하기: 고르면 바로 활성화
  // - AI와 함께 정리하기: AI 분석 자료가 1개 이상 있어야 활성화
  const canStart =
    isDraftLoaded &&
    isFinalResultInputValid() &&
    (method === "manual" || (method === "ai" && aiMaterials.length > 0));

  const getFinalResultInfo = (): Pick<
    RecordInfo,
    "type" | "finalResultFile" | "finalResultText" | "finalResultUrl"
  > => {
    if (resultInputMode === "text") {
      return {
        type: "텍스트",
        finalResultFile: undefined,
        finalResultText: resultText.trim(),
        finalResultUrl: undefined,
      };
    }

    if (resultInputMode === "url") {
      return {
        type: "결과물 링크",
        finalResultFile: undefined,
        finalResultText: undefined,
        finalResultUrl: resultUrl.trim(),
      };
    }

    return {
      type: resultFiles[0] ? getRecordTypeFromFile(resultFiles[0].file) : "",
      finalResultFile: resultFiles[0]?.file,
      finalResultText: undefined,
      finalResultUrl: undefined,
    };
  };

  const saveInputBeforeContinuing = async () => {
    try {
      await persistInput(draftTitle);
      return true;
    } catch (error) {
      console.error("다음 단계로 이동하기 전에 저장하지 못했어요.", error);
      setSaveStatus(null);
      setSavedAtText("");
      return false;
    }
  };

  // AI 자료가 있으면 분석 상태로, 없으면 제작 과정 편집으로 분기함
  // AI 방식 선택 시 분석 대기·완료 상태를 보여줌. 서버 분석을 연결하면 요청 결과로 상태를 갱신
  const handleStart = async () => {
    if (!isDraftLoaded) return;
    setHasAttemptedStart(true);

    if (!isFinalResultInputValid()) return;

    if (method === "ai" && aiMaterialFilesSize >= MAX_UPLOAD_FILE_SIZE) {
      setAiMaterialFileError(AI_MATERIAL_SIZE_ERROR);
      return;
    }

    if (!method || !(await saveInputBeforeContinuing())) return;

    if (method === "ai" && aiMaterials.length > 0) {
      setAnalysisMessageIndex(0);
      setAnalysisStatus("processing");
      return;
    }

    const recordInfo: RecordInfo = {
      method,
      ...getFinalResultInfo(),
      workSummary,
      aiMaterials,
    };

    navigate(ROUTES.process.edit, {
      state: { recordInfo, draftId },
    });
  };

  const handleDirectEdit = async () => {
    if (!isDraftLoaded) return;
    setHasAttemptedStart(true);

    if (!isFinalResultInputValid()) return;

    if (method === "ai" && aiMaterialFilesSize >= MAX_UPLOAD_FILE_SIZE) {
      setAiMaterialFileError(AI_MATERIAL_SIZE_ERROR);
      return;
    }

    if (!method || !(await saveInputBeforeContinuing())) return;

    const recordInfo: RecordInfo = {
      method,
      ...getFinalResultInfo(),
      workSummary,
      aiMaterials,
    };

    navigate(ROUTES.process.edit, {
      state: {
        recordInfo,
        draftId,
        processSteps: [],
        selectedResultsByStep: {},
        stepOrder: [],
      },
    });
  };

  // 선택한 AI 자료를 입력 목록에 추가. 서버 분석을 연결하면 선택 파일도 분석 요청에 포함
  // 파일 자료 추가
  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const currentFileTotal = aiMaterials.reduce(
      (total, material) => total + (material.file?.size ?? 0),
      0,
    );

    if (
      file.size >= MAX_UPLOAD_FILE_SIZE ||
      currentFileTotal + file.size >= MAX_UPLOAD_FILE_SIZE
    ) {
      setAiMaterialFileError(AI_MATERIAL_SIZE_ERROR);
      event.target.value = "";
      return;
    }

    setAiMaterialFileError("");
    setAiMaterials((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        type: "image",
        value: file.name,
        file,
      },
    ]);

    // 같은 파일을 다시 선택할 수 있도록 input 값을 초기화
    event.target.value = "";
  };

  // 자료 목록에 표시할 파일 유형
  const getMaterialTypeLabel = (material: AiMaterial) => {
    if (material.type === "text") return "TEXT";
    if (material.type === "link") return "LINK";

    const extension = material.file?.name.split(".").pop();
    return extension ? extension.toUpperCase() : "FILE";
  };

  // 분석 중에는 화면 이탈을 막고, 그 외에는 이탈 확인 모달을 표시
  const handleRequestExit = (destination: string | null = null) => {
    if (analysisStatus === "processing") return;

    setPendingDestination(destination);
    setIsExitDialogOpen(true);
  };

  // 화면 이탈 처리: 선택한 주소로 이동하거나 이전 페이지로 돌아감
  // 이동 목적지가 없으면 이전 페이지로 이동
  const navigateAfterExit = () => {
    if (pendingDestination !== null) {
      navigate(pendingDestination);
      return;
    }

    navigate(-1);
  };

  // 임시저장 후 나가기 선택
  const handleSaveAndLeave = () => {
    setIsExitDialogOpen(false);
    setShouldLeaveAfterSave(true);
    setIsDraftSaveOpen(true);
  };

  // 저장하지 않고 나가기 선택
  // 마지막 임시저장 이후 작성한 내용은 버림 (임시저장한 적이 없으면 기록 삭제)
  const handleLeaveWithoutSaving = () => {
    setIsExitDialogOpen(false);
    navigateAfterExit();
    if (draftId) void discardRecordDraft(draftId);
  };

  // 헤더의 임시저장 버튼 선택
  const handleOpenDraftSave = () => {
    setShouldLeaveAfterSave(false);
    setPendingDestination(null);
    setIsDraftSaveOpen(true);
  };

  // 임시저장 버튼 동작: 현재 브라우저 저장소에 기록. 서버 임시저장 기능 연결 지점
  // 임시저장 처리
  const handleDraftSave = async (title: string) => {
    if (!isDraftLoaded || !draftId) throw new Error("임시저장 ID가 없습니다.");
    const shouldNavigate = shouldLeaveAfterSave;

    setSaveStatus("saving");

    try {
      await persistInput(title);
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

    if (shouldNavigate) {
      setShouldLeaveAfterSave(false);
      navigateAfterExit();
    }
  };

  // 임시저장 모달을 닫으면 이탈 플래그도 초기화
  const handleCloseDraftSave = () => {
    setIsDraftSaveOpen(false);
    setShouldLeaveAfterSave(false);
  };

  // 자료 추가 메뉴 바깥을 누르면 메뉴 닫기
  useEffect(() => {
    if (!isAddMenuOpen) return;

    const handleOutsideClick = (event: PointerEvent) => {
      if (
        addMenuRef.current &&
        !addMenuRef.current.contains(event.target as Node)
      ) {
        setIsAddMenuOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, [isAddMenuOpen]);

  useEffect(() => {
    if (analysisStatus !== "processing") return;

    const timerId = window.setInterval(() => {
      setAnalysisMessageIndex(
        (current) => (current + 1) % analysisMessages.length,
      );
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [analysisStatus]);

  // 화면에 분석 진행 문구를 보여주는 임시 타이머. 서버 연결 후 실제 진행·완료·실패 응답을 사용
  useEffect(() => {
    if (analysisStatus !== "processing") return;

    const timeoutId = window.setTimeout(() => {
      setAnalysisStatus(MOCK_ANALYSIS_RESULT);
    }, 2500);

    return () => window.clearTimeout(timeoutId);
  }, [analysisStatus]);

  // 분석 완료 문구를 1초 보여준 뒤 AI 결과 확인 화면으로 이동
  useEffect(() => {
    if (analysisStatus !== "completed") return;

    const recordInfo: RecordInfo = {
      method,
      ...getFinalResultInfo(),
      workSummary,
      aiMaterials,
    };

    const timeoutId = window.setTimeout(() => {
      navigate(ROUTES.process.aiReview, {
        state: { recordInfo, draftId },
      });
    }, 1000);

    return () => window.clearTimeout(timeoutId);
  }, [
    analysisStatus,
    navigate,
    method,
    workSummary,
    aiMaterials,
    resultFiles,
    resultInputMode,
    resultText,
    resultUrl,
    draftId,
  ]);

  // ===== 화면 렌더링: 입력, 분석 상태, 입력 모달, 이탈/저장 모달 =====
  return (
    <div className="flex h-dvh overflow-hidden bg-surface-subtle">
      <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
        {/* 헤더 액션 */}
        <Header
          className="shrink-0"
          type="record"
          breadcrumbType="step1"
          onBackClick={() => handleRequestExit(ROUTES.home)}
          onSaveClick={handleOpenDraftSave}
          saveDisabled={!isDraftLoaded}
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

        {analysisStatus === "idle" && (
          <main
            className="min-h-0 w-full flex-1 overflow-y-auto overscroll-y-contain px-moaft-padding-xl py-moaft-padding-xxl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            onScroll={handleScroll}
            onWheel={(event) => {
              event.currentTarget.scrollBy({
                top: event.deltaY,
                behavior: "auto",
              });
            }}
          >
            <div className="mx-auto flex w-full max-w-[920px] flex-col gap-moaft-gap-xl px-8">
              {/* 결과물 입력 */}
              <section className="flex flex-col gap-moaft-gap-l">
                <div className="flex items-center justify-between gap-moaft-gap-m">
                  <div className="flex min-w-0 flex-wrap items-center gap-moaft-gap-m">
                    <h2 className="typo-ko-heading-2-semibold text-fg-neutral-title whitespace-nowrap">
                      결과물 업로드
                    </h2>
                    <p className="typo-ko-label-2-regular text-fg-neutral-description">
                      최종 결과물 한 개를 업로드해주세요
                    </p>
                  </div>
                  <ResultAddMenu onSelect={setResultAddType} />
                </div>

                {!hasResult ? (
                  <UploadZone
                    state={finalResultInputError ? "error" : "default"}
                    onFilesSelect={handleResultFilesSelect}
                  />
                ) : (
                  <div className="flex flex-wrap items-center gap-moaft-gap-s">
                    {resultInputMode === "file" &&
                      resultFiles.map(({ id, file, previewSrc }) => (
                        <FilePreviewCard
                          key={id}
                          fileName={file.name}
                          fileType={getResultFileType(file)}
                          previewSrc={previewSrc}
                          onRemove={() => handleRemoveResultFile(id)}
                        />
                      ))}
                    {resultInputMode === "text" && (
                      <FilePreviewCard
                        fileName={resultText.trim().split("\n")[0]}
                        fileType="텍스트"
                        previewSrc={filePreviewPlaceholder}
                        onRemove={handleRemoveTextResult}
                      />
                    )}
                    {resultInputMode === "url" && (
                      <FilePreviewCard
                        fileName={resultUrl}
                        fileType="결과물 링크"
                        previewSrc={filePreviewPlaceholder}
                        onRemove={handleRemoveTextResult}
                      />
                    )}
                  </div>
                )}

                {finalResultInputError && (
                  <p className="typo-ko-caption-regular text-fg-system-strong">
                    {finalResultInputError}
                  </p>
                )}

                <input
                  ref={resultFileInputRef}
                  type="file"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.currentTarget.files?.[0];
                    if (file) handleResultFilesSelect([file]);
                    event.currentTarget.value = "";
                  }}
                />
              </section>

              {/* 정리 방식 선택 */}
              <section className="flex flex-col gap-moaft-gap-l">
                <div className="flex flex-wrap items-center gap-moaft-gap-m">
                  <h2 className="typo-ko-heading-2-semibold text-fg-neutral-title">
                    정리 방식
                  </h2>
                  {method && (
                    <p className="typo-ko-label-2-regular text-fg-neutral-description">
                      {methodDescriptions[method]}
                    </p>
                  )}
                </div>

                <div className="flex gap-moaft-gap-xs">
                  <FilterChip
                    label="AI와 함께 정리하기"
                    size="L"
                    selected={method === "ai"}
                    onClick={() => {
                      setMethod("ai");
                      setIsAddMenuOpen(false);
                      closeMaterialDialog();
                    }}
                  />
                  <FilterChip
                    label="직접 정리하기"
                    size="L"
                    selected={method === "manual"}
                    onClick={() => {
                      setMethod("manual");
                      setIsAddMenuOpen(false);
                      closeMaterialDialog();
                    }}
                  />
                </div>

                {method === "ai" && (
                  <div className="flex w-[640px] max-w-full flex-col gap-moaft-gap-l">
                    {/* AI 분석용 작업 요약 */}
                    <TextField
                      id="work-summary"
                      label="AI 분석용 작업 한 줄 요약"
                      placeholder="무엇을 왜 만드셨나요?"
                      caption="작업 맥락을 알려주시면 분석 정확도를 높일 수 있어요"
                      value={workSummary}
                      onChange={setWorkSummary}
                      maxLength={40}
                    />

                    {/* AI 사용 기록 관리 */}
                    <section className="flex flex-col gap-moaft-gap-s">
                      <h3 className="typo-ko-label-2-medium text-fg-neutral-title">
                        AI 사용 기록
                      </h3>

                      <div ref={addMenuRef} className="relative w-fit">
                        <ActionButton
                          label="추가하기"
                          variant="tertiary"
                          size="S"
                          trailingIcon={
                            <img src={iconPlus} alt="" aria-hidden="true" />
                          }
                          onClick={() => setIsAddMenuOpen((open) => !open)}
                        />

                        {/* 자료 추가 메뉴 */}
                        {isAddMenuOpen && (
                          <Menu className="absolute left-full top-0 z-20 ml-moaft-gap-xs w-[220px] max-w-none">
                            <MenuItem
                              label="기기에서 업로드"
                              leadingIcon={
                                <img src={iconFile} alt="" aria-hidden="true" />
                              }
                              onClick={() => {
                                setIsAddMenuOpen(false);
                                fileInputRef.current?.click();
                              }}
                            />

                            <MenuItem
                              label="텍스트 내용 추가"
                              leadingIcon={
                                <img src={iconText} alt="" aria-hidden="true" />
                              }
                              showArrow={false}
                              onClick={() => {
                                setMaterialInputType("text");
                                setIsAddMenuOpen(false);
                              }}
                            />

                            <MenuItem
                              label="링크 추가"
                              leadingIcon={
                                <img src={iconLink} alt="" aria-hidden="true" />
                              }
                              showArrow={false}
                              onClick={() => {
                                setMaterialInputType("link");
                                setIsAddMenuOpen(false);
                              }}
                            />
                          </Menu>
                        )}
                      </div>

                      {/* 파일 업로드 input */}
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*,.pdf"
                        className="hidden"
                        onChange={handleFileChange}
                        aria-label="AI 사용 기록 파일 업로드"
                      />

                      {aiMaterialFileError && (
                        <p
                          role="alert"
                          className="mt-moaft-gap-xs typo-ko-caption-regular text-fg-system-strong"
                        >
                          {aiMaterialFileError}
                        </p>
                      )}

                      {/* 추가한 AI 자료 목록 */}
                      {aiMaterials.length > 0 && (
                        <ul className="flex flex-col">
                          {aiMaterials.map((material) => (
                            <li
                              key={material.id}
                              className="flex min-h-[58px] items-center gap-moaft-gap-s border-b border-border-neutral-default"
                            >
                              <img
                                src={materialIcons[material.type]}
                                alt=""
                                aria-hidden="true"
                                className="size-5 shrink-0"
                              />

                              <span className="min-w-0 truncate typo-ko-body-medium text-fg-neutral-title">
                                {material.value}
                              </span>

                              <span className="shrink-0 typo-ko-caption-regular text-fg-neutral-weak">
                                {getMaterialTypeLabel(material)}
                              </span>

                              <button
                                type="button"
                                aria-label="자료 삭제"
                                className="ml-auto flex size-11 shrink-0 items-center justify-center"
                                onClick={() =>
                                  handleRemoveMaterial(material.id)
                                }
                              >
                                <span
                                  aria-hidden="true"
                                  className="size-6 bg-fg-neutral-description"
                                  style={{ mask: `url("${iconClose}") center / contain no-repeat` }}
                                />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </section>
                  </div>
                )}
              </section>

              {/* 다음 단계 이동 */}
              <div className="flex justify-end">
                <ActionButton
                  label="시작하기"
                  variant="primary"
                  size="L"
                  disabled={!canStart}
                  onClick={handleStart}
                />
              </div>
            </div>
          </main>
        )}

        {analysisStatus === "idle" && (
          <div
            ref={scrollThumbRef}
            aria-hidden="true"
            className="pointer-events-none absolute right-0 w-1 rounded-moaft-full bg-fg-neutral-caption opacity-0"
          />
        )}

        {analysisStatus === "processing" && (
          <main className="flex flex-1 flex-col items-center justify-center">
            <div className="flex flex-col items-center">
              {/* 결과물 미리보기 영역. 결과물 업로드 구현 후 실제 미리보기로 연결 */}
              <img
                src={problemVisual}
                alt=""
                aria-hidden="true"
                className="size-[280px] object-contain"
              />

              <div className="mt-moaft-gap-l flex flex-col items-center gap-moaft-gap-xs">
                <h2 className="typo-ko-heading-1-semibold text-fg-neutral-title">
                  AI 분석 중
                  <span
                    aria-hidden="true"
                    className="ml-moaft-gap-xs animate-pulse"
                  >
                    ···
                  </span>
                </h2>

                <p className="typo-ko-body-medium text-fg-neutral-description">
                  {analysisMessages[analysisMessageIndex]}
                </p>
              </div>
            </div>
          </main>
        )}

        {analysisStatus === "failed" && (
          <main className="flex flex-1 flex-col items-center justify-center gap-moaft-gap-l">
            <div className="flex flex-col items-center gap-moaft-gap-xs text-center">
              <h2 className="typo-ko-heading-2-semibold text-fg-neutral-title">
                분석에 실패했어요
              </h2>
              <p className="typo-ko-body-regular text-fg-neutral-description">
                분석 중 문제가 발생했어요. 입력한 AI 자료는 보관되어 있어요.
              </p>
            </div>

            <div className="flex gap-moaft-gap-s">
              <ActionButton
                label="AI 분석 다시 시도하기"
                size="M"
                onClick={() => setAnalysisStatus("processing")}
              />
              <ActionButton
                label="직접 편집하기"
                size="M"
                variant="tertiary"
                disabled={!isDraftLoaded}
                onClick={handleDirectEdit}
              />
            </div>
          </main>
        )}

        {analysisStatus === "completed" && (
          <main className="flex flex-1 flex-col items-center justify-center gap-moaft-gap-xs text-center">
            <h2 className="typo-ko-heading-2-semibold text-fg-neutral-title">
              분석이 완료됐어요
            </h2>
            <p className="typo-ko-body-regular text-fg-neutral-description">
              결과를 확인하고 편집할 수 있어요
            </p>
          </main>
        )}

        {/* AI 텍스트·링크 자료 입력 모달 */}
        {method === "ai" && materialInputType && (
          <AiMaterialInputModal
            type={materialInputType}
            onConfirm={handleAddMaterial}
            onClose={closeMaterialDialog}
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

        {/* 임시저장 모달 */}
        {isDraftSaveOpen && (
          <DraftSaveModal
            initialTitle={draftTitle}
            onSave={handleDraftSave}
            onClose={handleCloseDraftSave}
            saveDisabled={!isDraftLoaded}
          />
        )}

        {/* 작성 중 화면을 나갈 때 표시하는 확인 모달 */}
        {isExitDialogOpen && (
          <ExitDialog
            onSaveAndExit={handleSaveAndLeave}
            onLeaveWithoutSaving={handleLeaveWithoutSaving}
            onClose={() => setIsExitDialogOpen(false)}
            saveDisabled={!isDraftLoaded}
          />
        )}
      </div>
    </div>
  );
}
