import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type {
  ProcessRecordReviewState,
  ProcessStep,
  PromptCardData,
} from "../../types/recordCreation";
import {
  commitRecordDraft,
  discardRecordDraft,
  getRecordDraft,
  updateRecordDraft,
} from "../../utils/recordDraftDB";
import { createVideoThumbnail } from "../../utils/createVideoThumbnail";
import Header from "../../components/layout/Header";
import UploadProgressModal from "../../components/record/modals/UploadProgressModal";
import UploadCompleteModal from "../../components/record/modals/UploadCompleteModal";
import UploadErrorModal from "../../components/record/modals/UploadErrorModal";
import DraftSaveModal from "../../components/record/modals/DraftSaveModal";
import ExitDialog from "../../components/record/modals/ExitDialog";
import StepListItem from "../../components/record/StepListItem";
import TagChip from "../../components/ui/TagChip";
import ActionButton from "../../components/ui/ActionButton";
import ToggleControl from "../../components/ui/ToggleControl";
import TextButton from "../../components/ui/TextButton";
import masterSymbol from "../../assets/icons/MasterSymbol.svg";
import PromptCard from "../../components/record/cards/PromptCard";
import ResultFilePreview from "../../components/record/ResultFilePreview";
import Badge from "../../components/ui/Badge";
import SumBox from "../../components/record/SumBox";
import PromptHeader from "../../components/record/PromptHeader";
import { ROUTES } from "../../routes";
import { MOCK_CURRENT_USER_ID } from "../../mocks/common";

type PreviewStep = ProcessStep & {
  tool: string[];
  image: string;
  file?: File;
  finalResultText?: string;
  finalResultUrl?: string;
  promptCards: PromptCardData[];
  isFinal?: boolean;
};

type ProcessRecordSettingsState = ProcessRecordReviewState & {
  draftId?: string;
  draftTitle?: string;
  title: string;
  type: string;
  category: string;
  hashtags: string[];
  steps: PreviewStep[];
  isPublic?: boolean;
  allowCopy?: boolean;
};

type SavedSettingsDraft = Partial<ProcessRecordSettingsState> & {
  selectedStepId?: string;
};

type VisibilitySettings = {
  isPublic: boolean;
  allowCopy: boolean;
};

// 공개 및 복제 설정 화면: 공개 여부와 프롬프트 복제 허용 여부를 저장하고 기록을 게시.
export default function ProcessRecordSettingsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const routeState = location.state as ProcessRecordSettingsState | null;
  const draftId =
    routeState?.draftId ??
    sessionStorage.getItem("moaft-active-record-draft-id") ??
    "";

  // 편집 화면에서 전달받은 기록 내용과 최종 결과물 미리보기
  const [pageState, setPageState] = useState<ProcessRecordSettingsState | null>(
    routeState,
  );
  const [finalResultThumbnailSrc, setFinalResultThumbnailSrc] = useState("");
  const [isLoading, setIsLoading] = useState(!routeState && Boolean(draftId));
  const [selectedStepId, setSelectedStepId] = useState(
    () =>
      routeState?.steps.find((step) => !step.isFinal)?.id ??
      routeState?.steps[0]?.id ??
      "",
  );

  // 공개 여부와 프롬프트 복제 허용 여부
  const [isPublic, setIsPublic] = useState(false);
  const [allowCopy, setAllowCopy] = useState(false);
  const [isVisibilitySaving, setIsVisibilitySaving] = useState(false);
  const [isSettingsReady, setIsSettingsReady] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"saving" | "saved" | null>(null);
  const [savedAtText, setSavedAtText] = useState("");
  const [isDraftSaveOpen, setIsDraftSaveOpen] = useState(false);
  const [isExitDialogOpen, setIsExitDialogOpen] = useState(false);
  const [leaveAfterDraftSave, setLeaveAfterDraftSave] = useState(false); // 임시저장을 마치면 홈으로 나갈지
  const [draftTitle, setDraftTitle] = useState(routeState?.draftTitle ?? "");
  const [isSaveCompleteOpen, setIsSaveCompleteOpen] = useState(false);
  const [isSaveErrorOpen, setIsSaveErrorOpen] = useState(false);
  const [isLinkCopied, setIsLinkCopied] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const uploadAttempt = useRef<AbortController | null>(null);
  const settingsAutosave = useRef<AbortController | null>(null);
  const restoredSettings = useRef<VisibilitySettings | null>(null);
  const [settingsLoadFailed, setSettingsLoadFailed] = useState(false);
  const [settingsLoadAttempt, setSettingsLoadAttempt] = useState(0);
  const [saveError, setSaveError] = useState("");

  // 저장된 기록 내용과 공개 설정 복원
  useEffect(() => {
    let cancelled = false;

    if (!draftId) return;

    getRecordDraft<SavedSettingsDraft>(draftId)
      .then((saved) => {
        if (cancelled) return;
        const data = saved?.data;
        setDraftTitle(
          data?.draftTitle ??
            routeState?.draftTitle ??
            data?.title ??
            routeState?.title ??
            "",
        );

        // 화면 이동 정보가 이전 값일 수 있어, 최신 저장값이 있으면 그 값을 우선
        const flags = {
          isPublic: data?.isPublic ?? routeState?.isPublic ?? false,
          allowCopy: data?.allowCopy ?? routeState?.allowCopy ?? false,
        };
        restoredSettings.current = flags;
        setIsPublic(flags.isPublic);
        setAllowCopy(flags.allowCopy);

        if (routeState) {
          setPageState(routeState);
        } else if (
          typeof data?.title === "string" &&
          typeof data.type === "string" &&
          typeof data.category === "string" &&
          Array.isArray(data.hashtags) &&
          Array.isArray(data.steps)
        ) {
          setPageState({ ...data, draftId } as ProcessRecordSettingsState);
          setSelectedStepId(
            data.steps.find((step) => step.id === data.selectedStepId)?.id ??
              data.steps.find((step) => !step.isFinal)?.id ??
              data.steps[0]?.id ??
              "",
          );
        }
        setIsSettingsReady(true);
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("공개 설정을 불러오지 못했어요.", error);
        setSettingsLoadFailed(true);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [draftId, routeState, settingsLoadAttempt]);

  // 기록 내용과 공개 설정을 함께 저장
  const persistSettings = useCallback(
    async (
      signal?: AbortSignal,
      completed = false,
      includePageState = false,
      draftTitleOverride?: string,
    ) => {
      await updateRecordDraft(
        draftId,
        (current) => ({
          ...current,
          // 편집 내용이 아직 저장되지 않은 경우에만 화면 이동으로 전달된 값으로 복원
          ...(pageState &&
          (includePageState || typeof current.title !== "string")
            ? {
                draftTitle:
                  draftTitleOverride?.trim() ||
                  pageState.draftTitle?.trim() ||
                  pageState.title ||
                  "무제",
                recordInfo: pageState.recordInfo,
                title: pageState.title,
                type: pageState.type,
                category: pageState.category,
                hashtags: pageState.hashtags,
                steps: pageState.steps.map(({ image, ...step }) => ({
                  ...step,
                  ...(step.file ? {} : { image }),
                })),
              }
            : {}),
          selectedStepId,
          isPublic,
          allowCopy,
          ...(completed ? { isCompleted: true } : {}),
        }),
        signal,
      );
      restoredSettings.current = { isPublic, allowCopy };
    },
    [draftId, pageState, selectedStepId, isPublic, allowCopy],
  );

  const settingsChanged = () =>
    restoredSettings.current?.isPublic !== isPublic ||
    restoredSettings.current?.allowCopy !== allowCopy;

  // 공개 여부는 화면을 나가도 저장이 취소되지 않도록 즉시 저장
  const handlePublicChange = async (nextIsPublic: boolean) => {
    if (!draftId || !isSettingsReady || isVisibilitySaving) return;

    const previousIsPublic = restoredSettings.current?.isPublic ?? isPublic;

    settingsAutosave.current?.abort();
    setIsPublic(nextIsPublic);
    setIsVisibilitySaving(true);
    setSaveError("");
    setSaveStatus("saving");

    try {
      await updateRecordDraft(draftId, (current) => ({
        ...current,
        isPublic: nextIsPublic,
        allowCopy,
      }));

      if (!nextIsPublic && typeof BroadcastChannel !== "undefined") {
        const channel = new BroadcastChannel("moaft-record-visibility");
        channel.postMessage({ draftId, isPublic: false });
        channel.close();
      }
      
      settingsAutosave.current?.abort();
      restoredSettings.current = { isPublic: nextIsPublic, allowCopy };
      setSaveStatus("saved");
      setSavedAtText("마지막 저장: 방금");
    } catch (error) {
      console.error("공개 설정을 저장하지 못했어요.", error);
      setIsPublic(previousIsPublic);
      setSaveStatus(null);
      setSavedAtText("");
      setSaveError("공개 설정을 저장하지 못했어요. 다시 시도해 주세요.");
    } finally {
      setIsVisibilitySaving(false);
    }
  };

  // 복제 허용 설정은 마지막 입력 후 2초 뒤 자동 저장
  useEffect(() => {
    if (!pageState || !draftId || !isSettingsReady || isUploading) return;
    if (restoredSettings.current?.allowCopy === allowCopy) return;

    const attempt = new AbortController();
    settingsAutosave.current = attempt;
    const timeoutId = window.setTimeout(async () => {
      if (attempt.signal.aborted) return;
      setSaveStatus("saving");

      try {
        await persistSettings(attempt.signal);
        if (attempt.signal.aborted) return;
        setSaveStatus("saved");
        setSavedAtText("마지막 저장: 방금");
      } catch (error) {
        if (attempt.signal.aborted) return;
        console.error("설정 자동저장에 실패했어요.", error);
        setSaveStatus(null);
        setSavedAtText("");
      }
    }, 2000);

    return () => {
      window.clearTimeout(timeoutId);
      attempt.abort();
    };
  }, [
    pageState,
    draftId,
    isSettingsReady,
    isUploading,
    isPublic,
    allowCopy,
    persistSettings,
  ]);

  useEffect(() => () => uploadAttempt.current?.abort(), []);

  // 미리보기에 사용할 단계와 최종 결과물
  const selectedStep = pageState?.steps.find(
    (step) => step.id === selectedStepId,
  );
  const finalResultStep =
    pageState?.steps.find((step) => step.isFinal) ?? pageState?.steps[0];
  const selectedStepFile =
    selectedStep?.file ??
    (selectedStep?.isFinal
      ? pageState?.recordInfo?.finalResultFile
      : undefined);
  const finalResultFile =
    finalResultStep?.file ?? pageState?.recordInfo?.finalResultFile;

  useEffect(() => {
    let cancelled = false;
    let ownedThumbnailUrl = "";

    const loadThumbnail = async () => {
      let previewSrc = finalResultStep?.image || masterSymbol;

      if (finalResultFile?.type.startsWith("image/")) {
        previewSrc = URL.createObjectURL(finalResultFile);
        ownedThumbnailUrl = previewSrc;
      } else if (finalResultFile?.type.startsWith("video/")) {
        previewSrc = await createVideoThumbnail(finalResultFile, masterSymbol);

        if (previewSrc !== masterSymbol) {
          ownedThumbnailUrl = previewSrc;
        }
      }

      if (cancelled) {
        if (ownedThumbnailUrl) URL.revokeObjectURL(ownedThumbnailUrl);
        return;
      }

      setFinalResultThumbnailSrc(previewSrc);
    };

    void loadThumbnail();

    return () => {
      cancelled = true;
      if (ownedThumbnailUrl) URL.revokeObjectURL(ownedThumbnailUrl);
    };
  }, [finalResultFile, finalResultStep?.image]);

  const recordDate = new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date());
  const shareUrl = draftId
    ? `${window.location.origin}${ROUTES.process.share(draftId)}`
    : "";

  // 공유 링크 복사 및 편집 화면으로 돌아가기
  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setIsLinkCopied(true);
      window.setTimeout(() => setIsLinkCopied(false), 1500);
    } catch {
      setSaveError("공유 링크를 복사하지 못했어요.");
    }
  };

  // 바뀐 설정을 저장한 뒤 이동. 저장에 실패하면 이동하지 않음
  const leaveAfterSave = async (destination: () => void) => {
    if (isSettingsReady && settingsChanged()) {
      settingsAutosave.current?.abort();
      try {
        await persistSettings();
      } catch (error) {
        console.error("공개 설정을 저장하지 못했어요.", error);
        setSaveError("설정을 저장하지 못했어요. 다시 시도해 주세요.");
        return;
      }
    }
    destination();
  };

  // [<] 작성 중인 내용을 임시저장할지 묻는 이탈 확인 모달 열기
  const handleBack = () => {
    if (isUploading) return;
    setIsExitDialogOpen(true);
  };

  // [임시저장하고 나가기]: 임시저장 모달로 이어지고, 저장을 마치면 홈으로 이동
  const handleSaveAndExit = () => {
    setIsExitDialogOpen(false);
    handleOpenDraftSave(true);
  };

  // [저장하지 않고 나가기]: 마지막 임시저장 이후 작성한 내용은 버리고 홈으로 이동
  const handleLeaveWithoutSaving = () => {
    setIsExitDialogOpen(false);
    settingsAutosave.current?.abort();
    navigate(ROUTES.home);
    if (draftId) void discardRecordDraft(draftId);
  };

  // 단계 표시의 [내용 편집하기]: 편집 화면으로 돌아감
  const handleBackToEdit = () =>
    leaveAfterSave(() => navigate(ROUTES.process.edit, { state: pageState }));

  // leaveAfter: 이탈 확인 모달의 [임시저장하고 나가기]로 열었으면 true
  const handleOpenDraftSave = (leaveAfter = false) => {
    if (!isSettingsReady || isUploading) return;
    setSaveError("");
    setLeaveAfterDraftSave(leaveAfter);
    setIsDraftSaveOpen(true);
  };

  const handleCloseDraftSave = () => {
    setIsDraftSaveOpen(false);
    setLeaveAfterDraftSave(false);
  };

  // 임시저장과 기록 게시
  const handleDraftSave = async (title: string) => {
    if (!pageState || !draftId || !isSettingsReady || isUploading)
      throw new Error("임시저장할 수 없는 상태예요.");

    settingsAutosave.current?.abort();
    setSaveStatus("saving");

    try {
      // 수동 임시저장은 현재 화면의 기록 내용과 공개 설정을 함께 저장
      await persistSettings(undefined, false, true, title);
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
    if (leaveAfterDraftSave) navigate(ROUTES.home);
  };

  const handleCancelUpload = () => {
    uploadAttempt.current?.abort();
    uploadAttempt.current = null;
    setIsUploading(false);
    setSaveStatus(null);
    setSavedAtText("");
  };

  // 지금은 브라우저 저장소에 기록을 저장. 서버 기록 생성 기능을 연결할 지점
  const handleUpload = async () => {
    if (!pageState || !draftId || !isSettingsReady || uploadAttempt.current)
      return;

    const attempt = new AbortController();
    uploadAttempt.current = attempt;
    settingsAutosave.current?.abort();
    setIsUploading(true);
    setSaveError("");
    setSaveStatus("saving");

    try {
      await new Promise<void>((resolve) => window.setTimeout(resolve, 700));
      if (attempt.signal.aborted) return;

      await persistSettings(attempt.signal, true);
      if (attempt.signal.aborted) return;
      // 업로드를 마친 내용을 저장된 기록으로 확정
      await commitRecordDraft(draftId);

      setSaveStatus("saved");
      setSavedAtText("마지막 저장: 방금");
      setIsSaveCompleteOpen(true);
    } catch (error) {
      if (attempt.signal.aborted) return;
      console.error("기록 저장에 실패했어요.", error);
      setSaveStatus(null);
      setSavedAtText("");
      setIsSaveErrorOpen(true);
    } finally {
      if (uploadAttempt.current === attempt) {
        uploadAttempt.current = null;
        setIsUploading(false);
      }
    }
  };

  const retrySettingsLoad = () => {
    setSettingsLoadFailed(false);
    setIsLoading(!pageState);
    setSettingsLoadAttempt((attempt) => attempt + 1);
  };

  const loadError = settingsLoadFailed && (
    <div className="flex items-center gap-moaft-gap-s">
      <p role="alert">공개 설정을 불러오지 못했어요.</p>
      <TextButton label="다시 시도" onClick={retrySettingsLoad} />
    </div>
  );

  if (isLoading) {
    return (
      <main className="min-h-dvh bg-surface-subtle p-moaft-padding-xl">
        <p className="typo-ko-body-regular text-fg-neutral-description">
          기록 정보를 불러오는 중이에요.
        </p>
      </main>
    );
  }

  if (!pageState) {
    return (
      <main className="min-h-dvh bg-surface-subtle p-moaft-padding-xl">
        <p className="typo-ko-body-regular text-fg-neutral-description">
          기록 정보를 불러오지 못했어요. 이전 화면으로 돌아가 다시 시도해주세요.
        </p>
        {loadError}
      </main>
    );
  }

  // 업로드 완료·실패 모달에 표시할 기록 요약
  const uploadSummary = {
    title: pageState.title,
    stepCount: pageState.steps.filter((step) => !step.isFinal).length,
    resultType: pageState.type,
    date: recordDate,
    resultFile: finalResultFile,
    resultSrc: finalResultStep?.image || undefined,
  };

  // ===== 화면 렌더링: 미리보기, 단계별 콘텐츠, 공개/복제 설정, 저장 상태 모달 =====
  return (
    <div className="flex h-dvh overflow-hidden bg-surface-subtle">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <Header
          type="record"
          breadcrumbType="step3"
          onBackClick={handleBack}
          onStep2Click={handleBackToEdit}
          onSaveClick={() => handleOpenDraftSave()}
          saveStatus={saveStatus}
          savedAtText={savedAtText}
          saveDisabled={!isSettingsReady || isUploading}
        />
        {loadError && <div className="px-moaft-padding-xl">{loadError}</div>}

        <div className="flex min-h-0 flex-1 overflow-hidden">
          <aside
            className="flex min-h-0 w-[400px] shrink-0 flex-col overflow-y-auto overscroll-y-contain bg-surface-light px-moaft-padding-xl pb-moaft-padding-l pt-moaft-padding-xxl"
            onWheel={(event) => {
              event.currentTarget.scrollBy({
                top: event.deltaY,
                behavior: "auto",
              });
              event.stopPropagation();
            }}
          >
            <div className="flex-none">
              <p className="typo-ko-caption-regular text-fg-neutral-description">
                미리보기를 확인하세요
              </p>

              <div className="mt-moaft-gap-l flex gap-moaft-gap-xs">
                <Badge label="Progress" leadingIcon={false} />
                {pageState.type && (
                  <Badge
                    label={pageState.type}
                    leadingIcon={false}
                    type="subtle"
                  />
                )}
              </div>

              <h1 className="mt-moaft-gap-s typo-ko-title-2-semibold text-fg-neutral-title">
                {pageState.title}
              </h1>

              <div className="mt-moaft-gap-l flex flex-wrap gap-moaft-gap-xs">
                {pageState.hashtags.map((tag) => (
                  <TagChip
                    key={tag}
                    label={tag}
                    style="neutral"
                    removeButton={false}
                  />
                ))}
              </div>

              <SumBox
                category={pageState.category || "미설정"}
                tools={[
                  ...new Set(pageState.steps.flatMap((step) => step.tool)),
                ].filter(Boolean)}
                authorId={MOCK_CURRENT_USER_ID}
                authorAvatar={masterSymbol}
                authorFallbackSrc={masterSymbol}
                date={new Intl.DateTimeFormat("sv-SE")
                  .format(new Date())
                  .split("-")
                  .join(".")}
                className="mt-moaft-gap-l"
              />

              <section className="mt-moaft-gap-xl">
                <div className="mb-moaft-gap-l flex items-center justify-between">
                  <h2 className="typo-ko-body-semibold text-fg-neutral-title">
                    단계 확인
                  </h2>
                  <span className="typo-ko-caption-regular text-fg-neutral-description">
                    {pageState.steps.length}개
                  </span>
                </div>

                <div className="flex flex-col gap-moaft-gap-s">
                  {pageState.steps.map((step, index) => (
                    <StepListItem
                      key={step.id}
                      title={step.title}
                      description={step.tool.join(", ") || "사용 도구"}
                      active={selectedStepId === step.id}
                      final={Boolean(step.isFinal)}
                      stepNumber={index}
                      badge={false}
                      showCheckmark={false}
                      handle={false}
                      thumbnailSrc={
                        step.isFinal ? finalResultThumbnailSrc : undefined
                      }
                      onClick={() => setSelectedStepId(step.id)}
                    />
                  ))}
                </div>
              </section>
            </div>
          </aside>

          <main
            className="min-h-0 min-w-0 flex-1 overflow-y-auto px-moaft-padding-xxl py-moaft-padding-xxl"
            onWheel={(event) => {
              event.currentTarget.scrollBy({
                top: event.deltaY,
                behavior: "auto",
              });
              event.stopPropagation();
            }}
          >
            <div className="rounded-moaft-m bg-surface-light p-moaft-padding-l">
              {selectedStep ? (
                <PromptHeader
                  mode="view"
                  titleValue={selectedStep.title}
                  stepNumber={
                    selectedStep.isFinal
                      ? undefined
                      : pageState.steps
                          .filter((step) => !step.isFinal)
                          .findIndex((step) => step.id === selectedStep.id) + 1
                  }
                  models={selectedStep.isFinal ? [] : ["chatGpt", "Claude"]}
                />
              ) : (
                <p className="typo-ko-body-regular text-fg-neutral-description">
                  확인할 단계가 없어요.
                </p>
              )}
            </div>

            {selectedStep && (
              <div className="mt-[40px] grid grid-cols-[minmax(0,1fr)_500px] items-start gap-moaft-gap-l">
                <section className="flex min-w-0 flex-col gap-moaft-gap-m">
                  <h3 className="typo-ko-body-regular text-fg-neutral-description">
                    {selectedStep.isFinal ? "최종 결과물" : "단계별 결과물"}
                  </h3>

                  {selectedStep.finalResultText?.trim() ? (
                    <div className="h-[540px] overflow-auto whitespace-pre-wrap break-words rounded-moaft-m bg-surface-light p-moaft-padding-l typo-ko-body-regular text-fg-neutral-title">
                      {selectedStep.finalResultText}
                    </div>
                  ) : selectedStep.finalResultUrl?.trim() ? (
                    <div className="flex h-[540px] items-center justify-center rounded-moaft-m bg-surface-light p-moaft-padding-l">
                      <a
                        href={selectedStep.finalResultUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="break-all typo-ko-body-medium text-fg-accent-strong underline"
                      >
                        {selectedStep.finalResultUrl}
                      </a>
                    </div>
                  ) : selectedStepFile || selectedStep.image ? (
                    <ResultFilePreview
                      file={selectedStepFile}
                      src={
                        selectedStepFile
                          ? undefined
                          : selectedStep.image || undefined
                      }
                      alt={`${selectedStep.title} 결과물 미리보기`}
                      className="h-[540px]"
                    />
                  ) : (
                    <div className="flex h-[540px] items-center justify-center rounded-moaft-m bg-surface-light">
                      <p className="typo-ko-body-regular text-fg-neutral-description">
                        등록된 결과물이 없어요.
                      </p>
                    </div>
                  )}
                </section>

                <section className="flex w-[500px] flex-col gap-moaft-gap-m">
                  <h3 className="typo-ko-body-regular text-fg-neutral-description">
                    {selectedStep.isFinal ? "AI 정리 자료" : "프롬프트 및 설명"}
                  </h3>

                  {selectedStep.isFinal ? (
                    pageState.recordInfo?.aiMaterials?.length ? (
                      <div className="flex flex-col gap-moaft-gap-m">
                        {pageState.recordInfo.aiMaterials.map((material) => (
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
                          최종 결과물은 기록 첫 단계에서 등록한 내용이에요.
                        </p>
                      </div>
                    )
                  ) : selectedStep.promptCards.length > 0 ? (
                    <div className="flex flex-col gap-moaft-gap-m">
                      {selectedStep.promptCards.map((card) => (
                        <PromptCard
                          key={card.id}
                          type={card.type}
                          description={card.description}
                          prompt={card.prompt}
                          copyButton={false}
                          className="w-full max-w-none"
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-moaft-m bg-surface-light p-moaft-padding-m">
                      <p className="typo-ko-label-2-regular text-fg-neutral-description">
                        이 단계에는 프롬프트나 설명이 없어요.
                      </p>
                    </div>
                  )}
                </section>
              </div>
            )}
          </main>
        </div>

        <footer className="flex h-[100px] shrink-0 items-center justify-between border-t border-border-neutral-default bg-surface-light px-moaft-padding-xl">
          <div className="flex items-center gap-[60px]">
            <div className="flex items-center gap-moaft-gap-l">
              <div>
                <p className="typo-ko-body-medium text-fg-neutral-title">
                  기록 공개
                </p>
                <p className="typo-ko-label-2-regular text-fg-neutral-description">
                  기록을 게시할 때 적용할 공개 설정이에요
                </p>
              </div>
              <ToggleControl
                checked={isPublic}
                label={isPublic ? "공개" : "비공개"}
                disabled={!isSettingsReady || isVisibilitySaving}
                onChange={handlePublicChange}
              />
            </div>

            <div className="flex items-center gap-moaft-gap-l">
              <div>
                <p className="typo-ko-body-medium text-fg-neutral-title">
                  복제 허용
                </p>
                <p className="typo-ko-label-2-regular text-fg-neutral-description">
                  기록을 게시할 때 적용할 프롬프트 복제 설정이에요
                </p>
              </div>
              <ToggleControl
                checked={allowCopy}
                label={allowCopy ? "허용" : "비허용"}
                disabled={!isSettingsReady}
                onChange={setAllowCopy}
              />
            </div>
          </div>

          <div className="flex flex-col items-end gap-moaft-gap-xs">
            {saveError && (
              <p className="typo-ko-caption-regular text-fg-system-strong">
                {saveError}
              </p>
            )}
            <ActionButton
              label="업로드하기"
              size="L"
              disabled={!isSettingsReady}
              onClick={handleUpload}
            />
          </div>
        </footer>

        {/* [<]를 눌렀을 때 표시하는 이탈 확인 모달 */}
        {isExitDialogOpen && (
          <ExitDialog
            onSaveAndExit={handleSaveAndExit}
            onLeaveWithoutSaving={handleLeaveWithoutSaving}
            onClose={() => setIsExitDialogOpen(false)}
            saveDisabled={!isSettingsReady || !draftId}
          />
        )}

        {isDraftSaveOpen && (
          <DraftSaveModal
            initialTitle={draftTitle}
            onSave={handleDraftSave}
            onClose={handleCloseDraftSave}
            saveDisabled={!isSettingsReady || isUploading || !draftId}
          />
        )}

        {isUploading && <UploadProgressModal onCancel={handleCancelUpload} />}

        {isSaveCompleteOpen && (
          <UploadCompleteModal
            summary={uploadSummary}
            isPublic={isPublic}
            shareUrl={shareUrl}
            isLinkCopied={isLinkCopied}
            onCopyLink={handleCopyShareLink}
            onStartNew={() => {
              setIsSaveCompleteOpen(false);
              navigate(ROUTES.process.input);
            }}
            onViewRecord={() => {
              setIsSaveCompleteOpen(false);
              navigate(ROUTES.process.detail(draftId), {
                state: {
                  ...pageState,
                  draftId,
                  isPublic,
                  allowCopy,
                  from: "creation",
                },
              });
            }}
            onClose={() => setIsSaveCompleteOpen(false)}
          />
        )}

        {isSaveErrorOpen && (
          <UploadErrorModal
            summary={uploadSummary}
            errorCode="SAVE-0503"
            onInquiry={() => window.alert("문의하기 기능은 준비 중이에요.")}
            onRetry={() => {
              setIsSaveErrorOpen(false);
              void handleUpload();
            }}
            onClose={() => setIsSaveErrorOpen(false)}
          />
        )}
      </div>
    </div>
  );
}
