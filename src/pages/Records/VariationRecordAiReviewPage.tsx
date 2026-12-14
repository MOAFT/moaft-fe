import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Header from "../../components/layout/Header";
import DraftSaveModal from "../../components/record/modals/DraftSaveModal";
import ExitDialog from "../../components/record/modals/ExitDialog";
import StepHeader from "../../components/record/StepHeader";
import StepListItem from "../../components/record/StepListItem";
import TextBlock from "../../components/ui/TextBlock";
import ActionButton from "../../components/ui/ActionButton";
import TextButton from "../../components/ui/TextButton";

import { ROUTES } from "../../routes";
import { useAutoSave } from "../../hooks/useAutoSave";
import type { VariationItem } from "../../types/recordCreation";
import ResultFilePreview from "../../components/record/ResultFilePreview";
import { MOCK_VARIATION_ANALYSIS } from "../../mocks/variationRecord";
import {
  getActiveVariationDraftId,
  getVariationImageSrc,
  getVariationResultType,
  MIN_VARIATIONS,
  MAX_VARIATIONS,
  loadVariationDraft,
  saveVariationDraft,
} from "../../utils/variationDraft";
import { commitRecordDraft, discardRecordDraft } from "../../utils/recordDraftDB";

export default function VariationRecordAiReviewPage() {
  const navigate = useNavigate();
  const [draftId] = useState(getActiveVariationDraftId);

  // 입력 화면에서 저장한 AI 분석 결과
  const [analysis, setAnalysis] = useState<VariationItem[]>([]);
  const [selectedStepId, setSelectedStepId] = useState("");
  const [checkedStepIds, setCheckedStepIds] = useState<Set<string>>(new Set());
  const [loadState, setLoadState] = useState<"loading" | "ready" | "empty">(
    "loading",
  );

  // 화면에 들어오면 저장된 분석 결과와 선택 상태를 불러옴
  // 개발 모드에서 저장된 기록이 없으면 예시 데이터를 보여줌
  useEffect(() => {
    let cancelled = false;
    const applyResult = (variations: VariationItem[], checkedIds: string[]) => {
      setAnalysis(variations);
      setSelectedStepId(variations[0]?.id ?? "");
      setCheckedStepIds(new Set(checkedIds));
      setLoadState(variations.length > 0 ? "ready" : "empty");
    };

    (draftId ? loadVariationDraft(draftId) : Promise.resolve(null))
      .then((draft) => {
        if (cancelled) return;
        const review = draft?.reviewState;
        if (review) {
          applyResult(review.variations, review.checkedIds);
        } else if (import.meta.env.DEV) {
          applyResult(
            MOCK_VARIATION_ANALYSIS,
            MOCK_VARIATION_ANALYSIS.map((v) => v.id),
          );
        } else {
          setLoadState("empty");
        }
      })
      .catch((error) => {
        console.error("분석 결과를 불러오지 못했어요.", error);
        if (!cancelled) setLoadState("empty");
      });
    return () => {
      cancelled = true;
    };
  }, [draftId]);

  // 선택 상태 자동저장 (바뀌고 2초 뒤). 개발용 예시 데이터로 열었을 때(기록 ID 없음)는 저장하지 않음
  const saveReview = useCallback(async () => {
    if (!draftId) return;
    await saveVariationDraft(draftId, {
      reviewState: {
        variations: analysis,
        checkedIds: analysis
          .filter((v) => checkedStepIds.has(v.id))
          .map((v) => v.id),
      },
    });
  }, [draftId, analysis, checkedStepIds]);
  const { saveStatus, savedAtText, saveNow } = useAutoSave(
    saveReview,
    loadState === "ready" && Boolean(draftId),
  );
  // 임시저장 모달에 채워 둘 작업 제목. null이면 모달이 닫힌 상태
  const [draftSaveTitle, setDraftSaveTitle] = useState<string | null>(null);
  const [isExitDialogOpen, setIsExitDialogOpen] = useState(false);
  const [leaveAfterSave, setLeaveAfterSave] = useState(false); // 임시저장을 마치면 홈으로 나갈지
  const [previousSaveFailed, setPreviousSaveFailed] = useState(false);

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

  const steps = analysis;
  const selectedStep = steps.find((s) => s.id === selectedStepId) ?? steps[0];
  const checkedCount = checkedStepIds.size;

  const handleStepSelect = (id: string) => {
    setSelectedStepId(id);
  };

  const handleCheckedChange = (checked: boolean) => {
    setCheckedStepIds((current) => {
      const next = new Set(current);
      if (checked) {
        next.add(selectedStepId);
      } else {
        next.delete(selectedStepId);
      }
      return next;
    });
  };

  const handlePrevious = async () => {
    setPreviousSaveFailed(false);
    if (draftId && !(await saveNow())) {
      setPreviousSaveFailed(true);
      return;
    }
    navigate(draftId ? ROUTES.variation.inputWithDraft(draftId) : ROUTES.variation.input);
  };

  // 선택한 베리에이션만 내용 편집 화면으로 넘김
  // 기록 정리로 돌아왔다가 다시 넘어가면 편집 화면의 베리에이션은 새로 채워지고, 제목·카테고리·해시태그는 유지
  const handleNext = async () => {
    const checkedIds = analysis
      .filter((v) => checkedStepIds.has(v.id))
      .map((v) => v.id);
    if (checkedIds.length < MIN_VARIATIONS || checkedIds.length > MAX_VARIATIONS) return;
    if (draftId) {
      const draft = await loadVariationDraft(draftId);
      const previousEdit = draft?.editState;
      await saveVariationDraft(draftId, {
        reviewState: { variations: analysis, checkedIds },
        editState: {
          title: previousEdit?.title ?? "",
          type: getVariationResultType(draft?.inputState?.files[0]) || previousEdit?.type || "이미지",
          category: previousEdit?.category ?? "",
          hashtags: previousEdit?.hashtags ?? [],
          representativeId: null,
          variations: analysis.filter((v) => checkedStepIds.has(v.id)),
        },
      });
    }
    navigate(ROUTES.variation.edit);
  };

  if (loadState !== "ready" || !selectedStep) {
    return (
      <main className="flex min-h-dvh flex-col items-start gap-moaft-gap-s bg-surface-subtle p-moaft-padding-xl">
        <p className="typo-ko-body-regular text-fg-neutral-description">
          {loadState === "loading"
            ? "분석 결과를 불러오는 중이에요."
            : "분석 결과가 없어요. 결과물을 올리고 다시 시작해주세요."}
        </p>
        {loadState === "empty" && (
          <TextButton
            label="생성 모음 기록하기로 돌아가기"
            onClick={() => navigate(ROUTES.variation.input)}
          />
        )}
      </main>
    );
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-surface-subtle">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <Header
          type="record"
          title="생성 모음 기록하기"
          breadcrumbType="step1"
          onBackClick={handleRequestExit}
          onSaveClick={() => void openDraftSave()}
          saveStatus={saveStatus}
          savedAtText={savedAtText}
        />

        <div className="flex min-h-0 flex-1">
          {/* 왼쪽 사이드 패널 */}
          <aside className="flex w-[400px] shrink-0 flex-col bg-surface-light">
            <div className="flex min-h-0 flex-1 flex-col gap-moaft-gap-xl px-moaft-padding-xl pb-moaft-padding-xxl pt-moaft-padding-xxl">
              {/* 헤더 */}
              <div className="flex flex-col gap-moaft-gap-s">
                <h2 className="typo-ko-heading-2-semibold text-fg-neutral-title">
                  AI 분석 결과
                </h2>
                <p className="typo-ko-body-regular text-fg-neutral-weak">
                  기록으로 보관할 결과물을 모두 선택해주세요
                  <br />
                  프롬프트는 다음 단계에서 수정할 수 있어요
                </p>
              </div>

              {/* 결과물 목록 */}
              <section className="flex min-h-0 flex-1 flex-col gap-moaft-gap-m">
                <div className="flex shrink-0 items-center justify-between py-moaft-padding-xs">
                  <span className="typo-ko-label-2-regular text-fg-neutral-description">
                    결과물 {steps.length}개
                  </span>
                  <span className="typo-ko-label-2-medium text-fg-accent-strong">
                    선택됨 {checkedCount}개
                  </span>
                </div>

                <div
                  className="flex min-h-0 flex-1 flex-col gap-moaft-gap-s overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  onWheel={(e) => e.currentTarget.scrollBy({ top: e.deltaY })}
                >
                  {steps.map((step) => (
                    <StepListItem
                      key={step.id}
                      title={step.title || "베리에이션 이름"}
                      description={step.tools.join(", ") || "사용 도구"}
                      active={selectedStepId === step.id}
                      badge={false}
                      showNumber={false}
                      showCheckmark
                      checked={checkedStepIds.has(step.id)}
                      handle={false}
                      onClick={() => handleStepSelect(step.id)}
                    />
                  ))}
                </div>
              </section>
            </div>

            {checkedCount < MIN_VARIATIONS && (
              <p role="status" className="px-moaft-padding-xl typo-ko-label-2-regular text-fg-neutral-description">
                결과물을 2개 이상 선택해주세요.
              </p>
            )}

            {previousSaveFailed && (
              <p role="alert" className="px-moaft-padding-xl typo-ko-label-2-regular text-fg-system-strong">
                선택 내용을 저장하지 못했어요. 이전 버튼을 눌러 다시 시도해주세요.
              </p>
            )}

            {/* 하단 버튼 */}
            <div className="flex gap-moaft-gap-s bg-surface-light px-moaft-padding-xl pb-moaft-padding-xxl pt-moaft-padding-m">
              <ActionButton
                label="이전"
                variant="tertiary"
                fullWidth
                onClick={() => void handlePrevious()}
              />
              <ActionButton
                label="다음"
                variant="primary"
                fullWidth
                disabled={checkedCount < MIN_VARIATIONS || checkedCount > MAX_VARIATIONS}
                onClick={() => void handleNext()}
              />
            </div>
          </aside>

          {/* 오른쪽 콘텐츠 영역 */}
          <main
            className="min-h-0 min-w-0 flex-1 overflow-y-auto px-moaft-padding-xxl py-moaft-padding-xxl"
            onWheel={(e) => e.currentTarget.scrollBy({ top: e.deltaY })}
          >
            <div className="flex flex-col gap-moaft-gap-xl">
              <StepHeader
                mode="select"
                titleValue={selectedStep.title}
                models={selectedStep.tools}
                badge={false}
                checked={checkedStepIds.has(selectedStepId)}
                checkboxLabel="이 베리에이션을 기록할게요"
                onCheckedChange={handleCheckedChange}
              />

              <div className="grid grid-cols-[minmax(0,1fr)_420px] items-start gap-moaft-gap-l">
                {/* 결과물 이미지 */}
                <section className="flex h-[576px] min-w-0 flex-col gap-moaft-gap-s">
                  <h3 className="typo-ko-label-2-medium text-fg-neutral-description">
                    결과물
                  </h3>
                  <div className="min-h-px flex-1 overflow-hidden rounded-moaft-m bg-fill-tertiary-assistive">
                    <ResultFilePreview
                      file={selectedStep.file}
                      variationType={getVariationResultType(selectedStep.file)}
                      src={selectedStep.file ? undefined : getVariationImageSrc(selectedStep)}
                      alt={`${selectedStep.title} 결과물`}
                    />
                  </div>
                </section>

                {/* 프롬프트 */}
                <section className="flex w-[420px] flex-col gap-moaft-gap-s">
                  <h3 className="typo-ko-label-2-medium text-fg-neutral-description">
                    프롬프트
                  </h3>
                  <TextBlock
                    text={selectedStep.prompt}
                    expandButton
                    copyButton={false}
                  />
                </section>
              </div>
            </div>
          </main>
        </div>
      </div>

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
