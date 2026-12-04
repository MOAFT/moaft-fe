import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import Header from "../../components/layout/Header";
import Sidebar from "../../components/layout/Sidebar";
import AutoSaveIndicator from "../../components/ui/AutoSaveIndicator";
import ActionButton from "../../components/ui/ActionButton";
import TextButton from "../../components/ui/TextButton";
import TextField from "../../components/ui/TextField";
import FilterChip from "../../components/ui/FilterChip";
import FilePreviewCard from "../../components/common/FilePreviewCard";
import UploadZone from "../../components/common/UploadZone";
import Menu from "../../components/ui/Menu";
import MenuItem from "../../components/ui/MenuItem";
import AiMaterialInputModal from "../../components/common/AiMaterialInputModal";
import AiRecordList from "../../components/common/AiRecordList";
import type { AiRecord, AiRecordType } from "../../components/common/AiRecordList";
import RecordReferenceModal from "../../components/common/RecordReferenceModal";
import type { ReferenceRecord } from "../../components/common/RecordReferenceModal";

import masterSymbol from "../../assets/icons/MasterSymbol.svg";
import problemVisual from "../../assets/landing/problem-visual.png";
import iconWarning from "../../assets/icons/IconWarning.svg";
import iconDown from "../../assets/icons/IconDown.svg";
import iconPlus from "../../assets/icons/IconPlus.svg";
import iconFile from "../../assets/icons/IconFile.svg";
import iconLink from "../../assets/icons/IconLink.svg";
import iconText from "../../assets/icons/IconText.svg";
import iconSearch from "../../assets/icons/IconSearch.svg";

const MAX_FILES = 10;
const PREVIEW_LIMIT = 6;

type AnalysisStatus = "idle" | "processing" | "failed" | "completed";

const analysisMessages = [
  "한국어 대화를 분석하는 중",
  "사용한 도구를 정리하는 중",
  "작업 단계를 정리하는 중",
];

// [API 연결] 실제 분석 API 응답 상태로 교체합니다.
const MOCK_ANALYSIS_RESULT: "completed" | "failed" = "completed";

type OrganizeMode = "ai" | "manual";


type UploadedFile = {
  id: string;
  file: File;
  previewSrc: string;
};

function getFileType(file: File): string {
  if (file.type.startsWith("image/")) return "이미지";
  if (file.type.startsWith("video/")) return "영상";
  if (file.type === "application/pdf") return "PDF";
  return "파일";
}

async function createPreviewSrc(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) return "";
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.readAsDataURL(file);
  });
}

export default function VariationRecordInputPage() {
  const navigate = useNavigate();

  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [showAllFiles, setShowAllFiles] = useState(false);
  const [organizeMode, setOrganizeMode] = useState<OrganizeMode | null>(null);
  const [aiSummary, setAiSummary] = useState("");
  const [aiRecords, setAiRecords] = useState<AiRecord[]>([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<"text" | "link" | "reference" | null>(null);
  const [saveStatus, setSaveStatus] = useState<"saving" | "saved" | null>(null);
  const [savedAtText, setSavedAtText] = useState("");
  const [analysisStatus, setAnalysisStatus] = useState<AnalysisStatus>("idle");
  const [analysisMessageIndex, setAnalysisMessageIndex] = useState(0);

  const addMenuRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const menuDropdownRef = useRef<HTMLDivElement>(null);

  const hasFiles = uploadedFiles.length > 0;
  const isNearLimit = uploadedFiles.length >= MAX_FILES - 1;
  const displayedFiles = showAllFiles
    ? uploadedFiles
    : uploadedFiles.slice(0, PREVIEW_LIMIT);

  const canStart =
    hasFiles &&
    organizeMode !== null &&
    (organizeMode === "manual" || aiSummary.trim().length > 0);

  const handleFilesSelect = useCallback(
    async (files: File[]) => {
      const remaining = MAX_FILES - uploadedFiles.length;
      const toAdd = files.slice(0, remaining);
      const newUploads = await Promise.all(
        toAdd.map(async (file) => ({
          id: crypto.randomUUID(),
          file,
          previewSrc: await createPreviewSrc(file),
        })),
      );
      setUploadedFiles((current) => [...current, ...newUploads]);
    },
    [uploadedFiles.length],
  );

  const handleRemoveFile = (id: string) => {
    setUploadedFiles((current) => current.filter((f) => f.id !== id));
    if (uploadedFiles.length - 1 <= PREVIEW_LIMIT) {
      setShowAllFiles(false);
    }
  };

  const handleAddAiRecord = (
    type: AiRecordType,
    name: string,
    fileType: string,
  ) => {
    setAiRecords((current) => [
      ...current,
      { id: crypto.randomUUID(), type, name, fileType },
    ]);
    setIsMenuOpen(false);
  };

  const handleRemoveAiRecord = (id: string) => {
    setAiRecords((current) => current.filter((r) => r.id !== id));
  };

  const MOCK_RECENT_RECORDS: ReferenceRecord[] = [
    { id: "mock-1", title: "작업 타이틀", date: "2026.11.20" },
    { id: "mock-2", title: "AI 프롬프트 디자인", date: "2026.11.18" },
    { id: "mock-3", title: "UI 컴포넌트 개선", date: "2026.11.15" },
  ];

  const handleCloseModal = () => setActiveModal(null);

  const handleReferenceConfirm = (selected: ReferenceRecord[]) => {
    selected.forEach((record) => {
      handleAddAiRecord("reference", record.title, "참조");
    });
    setActiveModal(null);
  };

  const handleSave = () => {
    setSaveStatus("saving");
    setTimeout(() => {
      setSaveStatus("saved");
      setSavedAtText("마지막 저장: 방금");
    }, 500);
  };

  const handleStart = () => {
    if (organizeMode === "ai" && aiRecords.length > 0) {
      setAnalysisMessageIndex(0);
      setAnalysisStatus("processing");
      return;
    }
    navigate("/records/variation/new/ai-review");
  };

  const handleDirectEdit = () => {
    navigate("/records/new/edit");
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
      navigate("/records/variation/new/ai-review");
    }, 1000);
    return () => window.clearTimeout(timeoutId);
  }, [analysisStatus, navigate]);

  return (
    <div className="flex h-dvh overflow-hidden bg-fill-tertiary-assistive">
      <Sidebar
        profileSrc={masterSymbol}
        onItemNavigate={(href) => navigate(href)}
      />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <Header
          type="record"
          title="생성 모음 기록하기"
          breadcrumbType="step1"
          onBackClick={() => {
            if (analysisStatus === "processing") return;
            navigate(-1);
          }}
          onSaveClick={handleSave}
        />

        {analysisStatus === "idle" && (
        <main
          className="min-h-0 w-full flex-1 overflow-y-auto overscroll-y-contain py-moaft-padding-xl"
          onWheel={(event) => {
            event.currentTarget.scrollBy({ top: event.deltaY, behavior: "auto" });
          }}
        >
          <div className="mx-auto flex w-[856px] flex-col gap-moaft-gap-xl">
            {/* 자동저장 인디케이터 */}
            {saveStatus && (
              <AutoSaveIndicator
                status={saveStatus}
                savedAtText={savedAtText}
              />
            )}

            <div className="flex flex-col items-end gap-moaft-gap-xl">
              {/* ===== 결과물 업로드 섹션 ===== */}
              <section className="flex w-full flex-col gap-moaft-gap-l">
                <div className="flex flex-wrap items-center gap-moaft-gap-m">
                  <h2 className="flex items-center gap-moaft-gap-xs typo-ko-heading-1-semibold text-fg-neutral-title whitespace-nowrap">
                    <span>결과물 업로드</span>
                    <span>{uploadedFiles.length}</span>
                  </h2>
                  <div className="flex items-center gap-moaft-gap-xs">
                    {isNearLimit && (
                      <img
                        src={iconWarning}
                        alt=""
                        aria-hidden="true"
                        className="size-4 shrink-0"
                      />
                    )}
                    <p className="typo-ko-label-2-regular text-fg-neutral-description whitespace-nowrap">
                      10개까지 업로드할 수 있어요
                    </p>
                  </div>
                </div>

                {!hasFiles ? (
                  <UploadZone multiple onFilesSelect={handleFilesSelect} />
                ) : (
                  <div className="flex flex-col gap-moaft-gap-s">
                    <div className="flex flex-wrap gap-moaft-gap-s">
                      {displayedFiles.map((item) => (
                        <FilePreviewCard
                          key={item.id}
                          fileName={item.file.name}
                          fileType={getFileType(item.file)}
                          previewSrc={item.previewSrc}
                          onRemove={() => handleRemoveFile(item.id)}
                        />
                      ))}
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
                          underline={false}
                          onClick={() => setShowAllFiles((v) => !v)}
                        />
                      </div>
                    )}
                  </div>
                )}
              </section>

              {/* ===== 정리 방식 섹션 ===== */}
              <section className="flex w-full flex-col gap-moaft-gap-l">
                <div className="flex flex-col gap-moaft-gap-m">
                  <div className="flex flex-wrap items-center gap-moaft-gap-m">
                    <h2 className="typo-ko-heading-1-semibold text-fg-neutral-title whitespace-nowrap">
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
                      selected={organizeMode === "ai"}
                      onClick={() => setOrganizeMode(organizeMode === "ai" ? null : "ai")}
                    />
                    <FilterChip
                      label="직접 정리하기"
                      selected={organizeMode === "manual"}
                      onClick={() => setOrganizeMode(organizeMode === "manual" ? null : "manual")}
                    />
                  </div>
                </div>

                {/* AI 모드 추가 필드 */}
                {organizeMode === "ai" && (
                  <div className="flex w-[640px] flex-col gap-moaft-gap-l">
                    <TextField
                      id="ai-summary"
                      label="AI 분석용 작업 한 줄 요약"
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
                          className="hidden"
                          onChange={(event) => {
                            const file = event.currentTarget.files?.[0];
                            if (file) {
                              handleAddAiRecord(
                                "file",
                                file.name,
                                file.name.split(".").pop()?.toUpperCase() ?? "FILE",
                              );
                            }
                            event.currentTarget.value = "";
                            setIsMenuOpen(false);
                          }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </section>

              {/* 시작하기 버튼 */}
              <ActionButton
                label="시작하기"
                variant="primary"
                disabled={!canStart}
                onClick={handleStart}
              />
            </div>
          </div>
        </main>
        )}

        {/* AI 분석 중 */}
        {analysisStatus === "processing" && (
          <main className="flex flex-1 flex-col items-center justify-center">
            <div className="flex flex-col items-center gap-moaft-gap-xl">
              <img
                src={problemVisual}
                alt=""
                aria-hidden="true"
                className="size-70 object-contain"
              />
              <div className="flex flex-col items-center gap-moaft-gap-s">
                <h2 className="typo-ko-title-2-semibold text-fg-neutral-title">
                  AI 분석 중
                  <span aria-hidden="true" className="ml-moaft-gap-xs animate-pulse">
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

        {/* 분석 실패 */}
        {analysisStatus === "failed" && (
          <main className="flex flex-1 flex-col items-center justify-center">
            <div className="flex flex-col items-center gap-moaft-gap-xl w-[360px]">
              <img
                src={problemVisual}
                alt=""
                aria-hidden="true"
                className="size-70 object-contain"
              />
              <div className="flex flex-col items-center gap-moaft-gap-s text-center">
                <h2 className="typo-ko-title-2-semibold text-fg-neutral-title">
                  분석에 실패했어요
                </h2>
                <p className="typo-ko-body-medium text-fg-neutral-description">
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
          <main className="flex flex-1 flex-col items-center justify-center gap-moaft-gap-s text-center">
            <h2 className="typo-ko-title-2-semibold text-fg-neutral-title">
              분석이 완료됐어요
            </h2>
            <p className="typo-ko-body-medium text-fg-neutral-description">
              결과를 확인하고 편집할 수 있어요
            </p>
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

      {/* 기존 기록 참조 모달 */}
      {activeModal === "reference" && (
        <RecordReferenceModal
          recentRecords={MOCK_RECENT_RECORDS}
          onConfirm={handleReferenceConfirm}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
}
