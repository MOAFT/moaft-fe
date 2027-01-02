import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Header from "../../components/layout/Header";
import DraftSaveModal from "../../components/record/modals/DraftSaveModal";
import ExitDialog from "../../components/record/modals/ExitDialog";
import Dialog from "../../components/ui/Dialog";
import ActionButton from "../../components/ui/ActionButton";
import TextButton from "../../components/ui/TextButton";
import ToggleControl from "../../components/ui/ToggleControl";
import VariationRecordInfo from "../../components/record/VariationRecordInfo";
import VariationComparePanel from "../../components/record/VariationComparePanel";
import VariationCompareItem from "../../components/record/VariationCompareItem";
import { ROUTES } from "../../routes";
import { useAutoSave } from "../../hooks/useAutoSave";
import { MOCK_CURRENT_USER_ID } from "../../mocks/common";
import { MOCK_VARIATION_RECORD } from "../../mocks/variationRecord";
import {
  clearActiveVariationDraftId,
  getActiveVariationDraftId,
  getVariationValidationErrors,
  loadVariationRecordView,
  saveVariationDraft,
  type VariationRecordView,
  loadVariationDraft,
} from "../../utils/variationDraft";
import { commitRecordDraft, discardRecordDraft } from "../../utils/recordDraftDB";

import masterSymbol from "../../assets/icons/MasterSymbol.svg";

export default function VariationRecordSettingsPage() {
  const navigate = useNavigate();
  const [draftId] = useState(getActiveVariationDraftId);

  const [record, setRecord] = useState<VariationRecordView | null>(null);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "empty">(
    "loading",
  );
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [selectedRightId, setSelectedRightId] = useState<string | null>(null);
  const [isPublic, setIsPublic] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [allowCopy, setAllowCopy] = useState(false);

  // 내용 편집 화면에서 저장한 기록을 불러옴
  // 개발 모드에서 저장된 기록이 없으면 예시 데이터를 보여줌
  useEffect(() => {
    let cancelled = false;
    loadVariationRecordView(draftId)
      .then((saved) => {
        if (cancelled) return;
        const next = saved ?? MOCK_VARIATION_RECORD;
        if (!next) {
          setLoadState("empty");
          return;
        }
        setRecord(next);
        setSelectedLeftId(next.variations[0]?.id ?? null);
        setSelectedRightId(next.variations[1]?.id ?? null);
        setIsPublic(next.isPublic ?? false);
        setAllowCopy(next.allowCopy);
        setLoadState("ready");
      })
      .catch((error) => {
        console.error("기록을 불러오지 못했어요.", error);
        if (!cancelled) setLoadState("empty");
      });
    return () => {
      cancelled = true;
    };
  }, [draftId]);

  // 공개·복제 설정 자동저장 (바뀌고 2초 뒤). 개발용 예시 데이터로 열었을 때(기록 ID 없음)는 저장하지 않음
  const saveSettings = useCallback(async () => {
    if (!draftId) return;
    await saveVariationDraft(draftId, {
      settingsState: { isPublic, allowCopy },
    });
  }, [draftId, isPublic, allowCopy]);
  const { saveStatus, savedAtText, saveNow } = useAutoSave(
    saveSettings,
    loadState === "ready" && Boolean(draftId),
  );
  // 임시저장 모달에 채워 둘 작업 제목. null이면 모달이 닫힌 상태
  const [draftSaveTitle, setDraftSaveTitle] = useState<string | null>(null);
  const [isExitDialogOpen, setIsExitDialogOpen] = useState(false);
  const [leaveAfterSave, setLeaveAfterSave] = useState(false); // 임시저장을 마치면 홈으로 나갈지
  const [isBackToEditOpen, setIsBackToEditOpen] = useState(false);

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
  const handleLeaveWithoutSaving = () => {
    setIsExitDialogOpen(false);
    navigate(ROUTES.home);
    if (draftId) void discardRecordDraft(draftId);
  };

  const validateUpload = () => {
    if (!draftId || !record) return false;
    const errors = getVariationValidationErrors(record);
    if (errors.length) setUploadError(errors.join("\n"));
    return errors.length === 0;
  };

  const handleUpload = async () => {
    if (!draftId || isUploading || !validateUpload()) return;
    setIsUploading(true);
    try {
      await saveVariationDraft(draftId, {
        settingsState: { isPublic, allowCopy, uploadedAt: new Date().toISOString() },
      });
      await commitRecordDraft(draftId);
      clearActiveVariationDraftId();
      navigate(ROUTES.variation.detail(draftId), { state: { from: "creation" } });
    } catch {
      setUploadError("기록을 저장하지 못했어요. 다시 시도해주세요.");
    } finally {
      setIsUploading(false);
    }
  };

  if (loadState !== "ready" || !record) {
    return (
      <main className="flex min-h-dvh flex-col items-start gap-moaft-gap-s bg-surface-subtle p-moaft-padding-xl">
        <p className="typo-ko-body-regular text-fg-neutral-description">
          {loadState === "loading"
            ? "기록을 불러오는 중이에요."
            : "미리볼 기록이 없어요. 결과물을 올리고 다시 시작해주세요."}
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

  const VARIATIONS = record.variations;
  const leftVariation = VARIATIONS.find((v) => v.id === selectedLeftId) ?? null;
  const rightVariation = VARIATIONS.find((v) => v.id === selectedRightId) ?? null;

  return (
    <div className="flex h-dvh overflow-hidden bg-surface-subtle">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <Header
          type="record"
          title="생성 모음 기록하기"
          breadcrumbType="step3"
          onBackClick={handleRequestExit}
          onStep1Click={() => setIsBackToEditOpen(true)}
          onStep2Click={() => navigate(ROUTES.variation.edit)}
          onSaveClick={() => void openDraftSave()}
          saveStatus={saveStatus}
          savedAtText={savedAtText}
        />

        <div className="flex min-h-0 flex-1 overflow-hidden">
          {/* 왼쪽 사이드 패널 */}
          <aside
            className="flex min-h-0 w-[400px] shrink-0 flex-col overflow-y-auto overscroll-y-contain bg-surface-light px-moaft-padding-xl pb-moaft-padding-l pt-moaft-padding-xxl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            onWheel={(e) => e.currentTarget.scrollBy({ top: e.deltaY })}
          >
            <p className="mb-moaft-gap-l typo-ko-caption-medium text-fg-neutral-caption">
              미리보기를 확인하세요
            </p>
            <VariationRecordInfo
              title={record.title}
              type={record.type}
              hashtags={record.hashtags}
              category={record.category}
              tools={[...new Set(VARIATIONS.flatMap((v) => v.tools))]}
              authorId={MOCK_CURRENT_USER_ID}
              authorAvatar={masterSymbol}
              date={record.date}
              showAuthorDivider
            />

            <VariationComparePanel
              className="mt-moaft-gap-xl"
              variations={VARIATIONS}
              leftId={selectedLeftId}
              rightId={selectedRightId}
              onLeftChange={setSelectedLeftId}
              onRightChange={setSelectedRightId}
            />
          </aside>

          {/* 오른쪽 콘텐츠 영역 */}
          <main
            className="min-h-0 min-w-0 flex-1 overflow-y-auto px-moaft-padding-xxl py-moaft-padding-xxl"
            onWheel={(e) => e.currentTarget.scrollBy({ top: e.deltaY })}
          >
            <div className="grid grid-cols-2 gap-moaft-gap-l">
              <VariationCompareItem variation={leftVariation} />
              <VariationCompareItem variation={rightVariation} />
            </div>
          </main>
        </div>

        {/* 하단 스낵바 */}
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
                onChange={setIsPublic}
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
                onChange={setAllowCopy}
              />
            </div>
          </div>
          <ActionButton label="업로드하기" size="L" onClick={() => void handleUpload()} />
        </footer>
      </div>

      {uploadError && (
        <Dialog type="alert" title="기록을 확인해주세요" description={uploadError} primaryLabel="확인"
          onPrimaryClick={() => setUploadError("")} onClose={() => setUploadError("")} />
      )}

      {isBackToEditOpen && (
        <Dialog
          type="confirm"
          title="기록 정리로 돌아가시겠어요?"
          description="현재 설정 및 미리보기 단계에서의 변경사항은 반영되지 않아요."
          primaryLabel="실행하기"
          onPrimaryClick={() =>
            navigate(draftId ? ROUTES.variation.inputWithDraft(draftId) : ROUTES.variation.input)
          }
          onClose={() => setIsBackToEditOpen(false)}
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
