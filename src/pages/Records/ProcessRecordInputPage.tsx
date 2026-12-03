import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import ActionButton from "../../components/ui/ActionButton";
import FilterChip from "../../components/ui/FilterChip";
import TextArea from "../../components/ui/TextArea";
import TextButton from "../../components/ui/TextButton";
import TextField from "../../components/ui/TextField";
import FilePreviewCard from "../../components/common/FilePreviewCard";
import Header from "../../components/layout/Header";
import Sidebar from "../../components/layout/Sidebar";
import UploadZone from "../../components/common/UploadZone";
import Menu from "../../components/ui/Menu";
import MenuItem from "../../components/ui/MenuItem";
import type { AiMaterial, RecordInfo } from "../../types/recordCreation";
import { getRecordDraft, updateRecordDraft } from "../../utils/recordDraftDB";

import masterSymbol from "../../assets/icons/MasterSymbol.svg";
import iconText from "../../assets/icons/IconText.svg";
import iconLink from "../../assets/icons/IconLink.svg";
import iconPlus from "../../assets/icons/IconPlus.svg";
import iconFile from "../../assets/icons/IconFile.svg";
import iconCloseDisabled from "../../assets/icons/IconCloseDisabled.svg";
import iconClose from "../../assets/icons/IconClose.svg";
import problemVisual from "../../assets/landing/problem-visual.png";

// ===== P01: 최종 결과물·AI 자료 입력 화면 =====
// URL과 sessionStorage에서 동일한 임시저장 ID를 공유합니다.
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

const getRecordTypeFromFile = (file: File) => {
  if (file.type.startsWith("image/")) return "이미지";
  if (file.type.startsWith("video/")) return "영상";
  return "파일";
};

// 동영상의 첫 프레임을 썸네일로 만들고, 추출에 실패하면 기본 파일 아이콘을 사용합니다.
const createVideoThumbnail = (file: File): Promise<string> =>
  new Promise((resolve) => {
    const sourceUrl = URL.createObjectURL(file);
    const video = document.createElement("video");
    let finished = false;

    const finish = (previewSrc = iconFile) => {
      if (finished) return;
      finished = true;

      video.onloadeddata = null;
      video.onerror = null;
      video.removeAttribute("src");
      video.load();
      URL.revokeObjectURL(sourceUrl);
      resolve(previewSrc);
    };

    video.preload = "metadata";
    video.muted = true;
    video.playsInline = true;

    video.onloadeddata = () => {
      if (!video.videoWidth || !video.videoHeight) {
        finish();
        return;
      }

      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const context = canvas.getContext("2d");
      if (!context) {
        finish();
        return;
      }

      try {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
          (blob) => {
            finish(blob ? URL.createObjectURL(blob) : iconFile);
          },
          "image/jpeg",
          0.85,
        );
      } catch {
        finish();
      }
    };

    video.onerror = () => finish();
    video.src = sourceUrl;
    video.load();
  });

const isValidResultUrl = (value: string) => {
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

const analysisMessages = [
  "한국어 대화를 분석하는 중",
  "사용한 도구를 정리하는 중",
  "작업 단계를 정리하는 중",
];
// [API 연결] 아래 완료/실패 값과 타이머 목업을 실제 AI 분석 API의 응답 상태로 교체합니다.
const MOCK_ANALYSIS_RESULT: "completed" | "failed" = "completed";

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

  // 정리 방식 및 입력 내용
  const [method, setMethod] = useState<"ai" | "manual" | null>(null);
  const [workSummary, setWorkSummary] = useState("");

  // AI 자료 추가 메뉴 및 입력 상태
  const [aiMaterials, setAiMaterials] = useState<AiMaterial[]>([]);
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);
  const [materialInputType, setMaterialInputType] = useState<
    "link" | "text" | null
  >(null);
  const [materialValue, setMaterialValue] = useState("");
  const [resultFiles, setResultFiles] = useState<ResultFile[]>([]);
  const [resultInputMode, setResultInputMode] = useState<
    "file" | "text" | "url"
  >("file");
  const [resultText, setResultText] = useState("");
  const [resultUrl, setResultUrl] = useState("");
  const [hasAttemptedStart, setHasAttemptedStart] = useState(false);

  // 임시저장 모달 상태
  const [isDraftSaveOpen, setIsDraftSaveOpen] = useState(false);
  const [draftTitle, setDraftTitle] = useState("");
  const [saveStatus, setSaveStatus] = useState<"saving" | "saved" | null>(null);
  const [savedAtText, setSavedAtText] = useState("");
  const [isDraftLoaded, setIsDraftLoaded] = useState(false);
  const [draftLoadFailed, setDraftLoadFailed] = useState(false);
  const [draftLoadAttempt, setDraftLoadAttempt] = useState(0);

  // 이탈 확인 모달 상태와 이동할 목적지
  const [isExitDialogOpen, setIsExitDialogOpen] = useState(false);
  const [shouldLeaveAfterSave, setShouldLeaveAfterSave] = useState(false);
  const [pendingDestination, setPendingDestination] = useState<string | null>(
    null,
  );

  const [analysisStatus, setAnalysisStatus] = useState<AnalysisStatus>("idle");
  const [analysisMessageIndex, setAnalysisMessageIndex] = useState(0);

  // DOM 참조
  const fileInputRef = useRef<HTMLInputElement>(null);
  const resultFileInputRef = useRef<HTMLInputElement>(null);
  const addMenuRef = useRef<HTMLDivElement>(null);
  const resultPreviewUrlsRef = useRef<Set<string>>(new Set());
  const resultThumbnailRequestRef = useRef<string | null>(null);

  // 결과물 미리보기 URL을 페이지 종료 시 정리
  useEffect(() => {
    const previewUrls = resultPreviewUrlsRef.current;

    return () => {
      previewUrls.forEach((url) => URL.revokeObjectURL(url));
      previewUrls.clear();
    };
  }, []);

  // [API 연결] 현재는 브라우저 IndexedDB에서 복원합니다. 서버 임시저장 API 연결 시 GET /drafts/{draftId}로 대체하거나 동기화합니다.
  // 새로고침 후 임시저장된 입력값과 파일 복원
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
            let previewSrc = iconFile;

            if (file.type.startsWith("image/")) {
              previewSrc = URL.createObjectURL(file);
            } else if (file.type.startsWith("video/")) {
              previewSrc = await createVideoThumbnail(file);
            }

            if (previewSrc !== iconFile) {
              resultPreviewUrlsRef.current.add(previewSrc);
            }

            return { id, file, previewSrc };
          }),
        );

        if (cancelled) {
          restoredResultFiles.forEach(({ previewSrc }) => {
            if (previewSrc !== iconFile) {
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

  // [API 연결] 현재는 브라우저 IndexedDB에 저장합니다. 서버 연결 시 PUT/PATCH /drafts/{draftId}와 30일 보존 정책을 연결합니다.
  // 입력이 멈춘 뒤 2초 후 임시저장해요.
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

  // ===== 결과물·AI 자료 파일 관리 =====
  // [API 연결] 선택한 File은 현재 브라우저에만 보관됩니다. 실제 저장 시 파일 업로드 API 또는 presigned URL로 전송하고 반환된 파일 ID를 임시저장 데이터에 보관합니다.
  // 결과물 파일 업로드 및 미리보기 생성
  const handleResultFilesSelect = async (files: File[]) => {
    const file = files[0];
    if (!file) return;

    const previousFile = resultFiles[0];

    if (previousFile && previousFile.previewSrc !== iconFile) {
      URL.revokeObjectURL(previousFile.previewSrc);
      resultPreviewUrlsRef.current.delete(previousFile.previewSrc);
    }

    const id = crypto.randomUUID();
    resultThumbnailRequestRef.current = id;

    let previewSrc = iconFile;
    if (file.type.startsWith("image/")) {
      previewSrc = URL.createObjectURL(file);
    }

    if (previewSrc !== iconFile) {
      resultPreviewUrlsRef.current.add(previewSrc);
    }

    setResultFiles([{ id, file, previewSrc }]);

    if (file.type.startsWith("video/")) {
      const videoThumbnail = await createVideoThumbnail(file);

      if (resultThumbnailRequestRef.current !== id) {
        if (videoThumbnail !== iconFile) {
          URL.revokeObjectURL(videoThumbnail);
        }
        return;
      }

      if (videoThumbnail !== iconFile) {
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
    const removedFile = resultFiles.find((item) => item.id === id);

    if (resultThumbnailRequestRef.current === id) {
      resultThumbnailRequestRef.current = null;
    }

    if (removedFile && removedFile.previewSrc !== iconFile) {
      URL.revokeObjectURL(removedFile.previewSrc);
      resultPreviewUrlsRef.current.delete(removedFile.previewSrc);
    }

    setResultFiles((current) => current.filter((item) => item.id !== id));
  };

  // AI 자료 입력 모달 닫기 및 입력값 초기화
  const closeMaterialDialog = () => {
    setMaterialInputType(null);
    setMaterialValue("");
  };

  // AI 자료 삭제
  const handleRemoveMaterial = (id: string) => {
    setAiMaterials((current) =>
      current.filter((material) => material.id !== id),
    );
  };

  // 텍스트 또는 링크 자료 추가
  const handleAddMaterial = () => {
    const value = materialValue.trim();

    if (!value || !materialInputType) return;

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
  const resultUrlError =
    hasAttemptedStart &&
    resultInputMode === "url" &&
    !isValidResultUrl(resultUrl)
      ? "http:// 또는 https://로 시작하는 URL을 입력해주세요."
      : "";

  const finalResultInputError =
    hasAttemptedStart && resultInputMode === "file" && resultFiles.length === 0
      ? "최종 결과물 파일을 업로드해주세요."
      : hasAttemptedStart && resultInputMode === "text" && !resultText.trim()
        ? "최종 결과물 내용을 입력해주세요."
        : "";

  const isFinalResultInputValid = () => {
    if (resultInputMode === "file") return resultFiles.length > 0;
    if (resultInputMode === "text") return Boolean(resultText.trim());
    return isValidResultUrl(resultUrl);
  };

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

  // AI 자료가 있으면 분석 상태로, 없으면 제작 과정 편집으로 분기합니다.
  // [API 연결] AI 분기에서는 processing 상태 변경을 실제 분석 요청/응답 처리로 교체합니다.
  const handleStart = async () => {
    if (!isDraftLoaded) return;
    setHasAttemptedStart(true);

    if (!isFinalResultInputValid()) return;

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

    navigate("/records/new/edit", {
      state: { recordInfo, draftId },
    });
  };

  const handleDirectEdit = async () => {
    if (!isDraftLoaded) return;
    setHasAttemptedStart(true);

    if (!isFinalResultInputValid()) return;

    if (!method || !(await saveInputBeforeContinuing())) return;

    const recordInfo: RecordInfo = {
      method,
      ...getFinalResultInfo(),
      workSummary,
      aiMaterials,
    };

    navigate("/records/new/edit", {
      state: {
        recordInfo,
        draftId,
        processSteps: [],
        selectedResultsByStep: {},
        stepOrder: [],
      },
    });
  };

  // [API 연결] AI 자료 파일도 현재 브라우저 상태에만 추가됩니다. 실제 분석 API에 파일을 전달하는 업로드 처리를 연결합니다.
  // 파일 자료 추가
  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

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

  // 이동 목적지로 이동. 목적지가 없으면 이전 페이지로 이동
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
  const handleLeaveWithoutSaving = () => {
    setIsExitDialogOpen(false);
    navigateAfterExit();
  };

  // 헤더의 임시저장 버튼 선택
  const handleOpenDraftSave = () => {
    setShouldLeaveAfterSave(false);
    setPendingDestination(null);
    setIsDraftSaveOpen(true);
  };

  // [API 연결] 현재는 IndexedDB 저장입니다. 서버 임시저장 endpoint와 연결할 지점입니다.
  // 임시저장 처리
  const handleDraftSave = async () => {
    if (!isDraftLoaded) return;
    const title = draftTitle.trim() || "무제";
    const shouldNavigate = shouldLeaveAfterSave;

    if (!draftId) {
      console.error("임시저장 ID가 없습니다.");
      return;
    }

    setSaveStatus("saving");

    try {
      await persistInput(title);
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

  // [API 연결] 이 타이머는 분석 완료/실패를 흉내 냅니다. 실제 분석 API의 pending/success/error 응답으로 상태를 갱신합니다.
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
      navigate("/records/new/ai-review", {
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
    <div className="flex h-dvh overflow-hidden bg-fill-tertiary-assistive">
      {/* 사이드바 메뉴 이동은 이탈 확인 후 진행 */}
      <Sidebar
        profileSrc={masterSymbol}
        onItemNavigate={(href) => handleRequestExit(href)}
      />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        {/* 헤더 액션 */}
        <Header
          className="shrink-0"
          type="record"
          breadcrumbType="step1"
          onBackClick={() => handleRequestExit("/home")}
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
            className="min-h-0 w-full flex-1 overflow-y-auto overscroll-y-contain px-moaft-padding-xl py-moaft-padding-xl"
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
                <div className="flex flex-wrap items-center gap-moaft-gap-s">
                  <h2 className="typo-ko-heading-1-semibold text-fg-neutral-title">
                    결과물 업로드
                  </h2>
                  <p className="typo-ko-label-2-regular text-fg-neutral-description">
                    파일, 텍스트, URL 중 하나를 등록해 주세요.
                  </p>
                </div>

                <div className="flex flex-wrap gap-moaft-gap-xs">
                  <FilterChip
                    label="파일"
                    selected={resultInputMode === "file"}
                    onClick={() => setResultInputMode("file")}
                  />
                  <FilterChip
                    label="텍스트"
                    selected={resultInputMode === "text"}
                    onClick={() => setResultInputMode("text")}
                  />
                  <FilterChip
                    label="URL"
                    selected={resultInputMode === "url"}
                    onClick={() => setResultInputMode("url")}
                  />
                </div>

                {resultInputMode === "file" &&
                  (resultFiles.length === 0 ? (
                    <UploadZone
                      state={finalResultInputError ? "error" : "default"}
                      onFilesSelect={handleResultFilesSelect}
                    />
                  ) : (
                    <div className="flex flex-wrap items-center gap-moaft-gap-s">
                      {resultFiles.map(({ id, file, previewSrc }) => (
                        <FilePreviewCard
                          key={id}
                          fileName={file.name}
                          fileType={getResultFileType(file)}
                          previewSrc={previewSrc}
                          onRemove={() => handleRemoveResultFile(id)}
                        />
                      ))}
                    </div>
                  ))}

                {resultInputMode === "file" && finalResultInputError && (
                  <p className="typo-ko-caption-regular text-fg-system-strong">
                    {finalResultInputError}
                  </p>
                )}

                {resultInputMode === "text" && (
                  <TextArea
                    id="final-result-text"
                    label="결과물 내용"
                    placeholder="최종 결과물 내용을 입력해주세요."
                    value={resultText}
                    onChange={setResultText}
                  />
                )}

                {resultInputMode === "text" && finalResultInputError && (
                  <p className="typo-ko-caption-regular text-fg-system-strong">
                    {finalResultInputError}
                  </p>
                )}

                {resultInputMode === "url" && (
                  <TextField
                    id="final-result-url"
                    label="결과물 URL"
                    placeholder="최종 결과물 링크를 입력해주세요."
                    value={resultUrl}
                    onChange={setResultUrl}
                    errorMessage={resultUrlError}
                  />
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
                <div className="flex flex-wrap items-center gap-x-moaft-gap-s gap-y-1">
                  <h2 className="typo-ko-heading-1-semibold text-fg-neutral-title">
                    정리 방식
                  </h2>
                  <p className="typo-ko-label-2-regular text-fg-neutral-description">
                    AI와의 대화기록 또는 기존 기록을 분석해서 여러 결과물을
                    모아드려요
                  </p>
                </div>

                <div className="flex gap-moaft-gap-xs">
                  <FilterChip
                    label="AI와 함께 정리하기"
                    selected={method === "ai"}
                    onClick={() => {
                      setMethod("ai");
                      setIsAddMenuOpen(false);
                      closeMaterialDialog();
                    }}
                  />
                  <FilterChip
                    label="직접 정리하기"
                    selected={method === "manual"}
                    onClick={() => {
                      setMethod("manual");
                      setIsAddMenuOpen(false);
                      closeMaterialDialog();
                    }}
                  />
                </div>

                {method === "ai" && (
                  <>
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
                        <div className="[&_button]:!bg-surface-light">
                          <ActionButton
                            label="추가하기"
                            variant="tertiary"
                            size="S"
                            trailingIcon={
                              <img src={iconPlus} alt="" aria-hidden="true" />
                            }
                            onClick={() => setIsAddMenuOpen((open) => !open)}
                          />
                        </div>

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
                                setMaterialValue("");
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
                                setMaterialValue("");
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

                      {/* 추가한 AI 자료 목록 */}
                      {aiMaterials.length > 0 && (
                        <ul className="flex flex-col">
                          {aiMaterials.map((material) => (
                            <li
                              key={material.id}
                              className="flex min-h-[58px] items-center gap-moaft-gap-s border-b border-border-neutral-default"
                            >
                              <img
                                src={iconLink}
                                alt=""
                                aria-hidden="true"
                                className="size-5 shrink-0"
                              />

                              <span className="min-w-0 truncate typo-ko-label-2-regular text-fg-neutral-title">
                                {material.value}
                              </span>

                              <span className="shrink-0 typo-ko-caption-regular text-fg-neutral-weak">
                                {getMaterialTypeLabel(material)}
                              </span>

                              <button
                                type="button"
                                aria-label="자료 삭제"
                                className="ml-auto flex size-8 shrink-0 items-center justify-center"
                                onClick={() =>
                                  handleRemoveMaterial(material.id)
                                }
                              >
                                <img
                                  src={iconCloseDisabled}
                                  alt=""
                                  aria-hidden="true"
                                  className="size-6"
                                />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </section>
                  </>
                )}
              </section>

              {/* 다음 단계 이동 */}
              <div className="flex justify-end">
                <ActionButton
                  label="시작하기"
                  variant="primary"
                  size="L"
                  disabled={!isDraftLoaded}
                  onClick={handleStart}
                />
              </div>
            </div>
          </main>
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
                <h2 className="typo-ko-body-medium text-fg-neutral-title">
                  AI 분석 중
                  <span
                    aria-hidden="true"
                    className="ml-moaft-gap-xs animate-pulse"
                  >
                    ···
                  </span>
                </h2>

                <p className="typo-ko-caption-regular text-fg-neutral-description">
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
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
            onClick={closeMaterialDialog}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="material-dialog-title"
              className="w-full max-w-[472px] rounded-moaft-m bg-surface-light p-moaft-padding-l"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="mb-moaft-gap-xs flex items-center justify-between">
                <h2
                  id="material-dialog-title"
                  className="typo-ko-label-2-medium text-fg-neutral-title"
                >
                  {materialInputType === "text" ? "텍스트 추가" : "링크 추가"}
                </h2>

                <button
                  type="button"
                  aria-label="닫기"
                  className="flex size-6 items-center justify-center"
                  onClick={closeMaterialDialog}
                >
                  <img
                    src={iconClose}
                    alt=""
                    aria-hidden="true"
                    className="size-6"
                  />
                </button>
              </div>

              <p className="mb-moaft-gap-s typo-ko-caption-regular text-fg-neutral-description">
                {materialInputType === "text"
                  ? "내용을 입력하거나 붙여넣으세요"
                  : "AI와의 대화기록을 첨부할 수 있어요"}
              </p>

              {materialInputType === "text" ? (
                <TextArea
                  id="ai-material-text"
                  label=""
                  showLabel={false}
                  showCaption={false}
                  showCounter={false}
                  placeholder="프롬프트, 대화 기록"
                  value={materialValue}
                  onChange={setMaterialValue}
                  className="[&_textarea]:min-h-[118px]"
                />
              ) : (
                <TextField
                  id="ai-material-link"
                  label=""
                  showLabel={false}
                  showCaption={false}
                  placeholder="링크를 붙여넣어주세요"
                  value={materialValue}
                  onChange={setMaterialValue}
                />
              )}

              <div className="mt-moaft-gap-s flex justify-end">
                <ActionButton
                  label="추가하기"
                  variant="tertiary"
                  size="S"
                  disabled={!materialValue.trim()}
                  onClick={handleAddMaterial}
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
                  disabled={!isDraftLoaded}
                  onClick={handleDraftSave}
                />
              </div>
            </section>
          </div>
        )}

        {/* 작성 중 화면을 나갈 때 표시하는 확인 모달 */}
        {isExitDialogOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="exit-dialog-title"
              className="w-full max-w-[402px] rounded-moaft-m bg-surface-light p-moaft-padding-xl"
            >
              <div className="mb-moaft-gap-s flex items-center justify-between">
                <h2
                  id="exit-dialog-title"
                  className="typo-ko-label-1-medium text-fg-neutral-title"
                >
                  작성 중인 내용을 임시저장할까요?
                </h2>

                <button
                  type="button"
                  aria-label="닫기"
                  onClick={() => setIsExitDialogOpen(false)}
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

              <p className="mb-moaft-gap-l typo-ko-label-2-regular text-fg-neutral-description">
                저장하지 않고 나가면 작성 중인 내용이 사라져요.
              </p>

              <div className="flex flex-col items-center gap-moaft-gap-s">
                <ActionButton
                  label="임시저장하고 나가기"
                  size="M"
                  fullWidth
                  disabled={!isDraftLoaded}
                  onClick={handleSaveAndLeave}
                />

                <TextButton
                  label="저장하지 않고 나가기"
                  underline
                  onClick={handleLeaveWithoutSaving}
                />
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
