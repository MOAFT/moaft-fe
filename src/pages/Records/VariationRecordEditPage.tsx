import React, { useCallback, useEffect, useRef, useState } from "react";
import type { Ref } from "react";
import { useNavigate } from "react-router-dom";
import { DragDropProvider, DragOverlay } from "@dnd-kit/react";
import { isSortable, useSortable } from "@dnd-kit/react/sortable";

import Header from "../../components/layout/Header";
import DraftSaveModal from "../../components/record/modals/DraftSaveModal";
import AiMaterialInputModal from "../../components/record/modals/AiMaterialInputModal";
import ExitDialog from "../../components/record/modals/ExitDialog";
import ActionButton from "../../components/ui/ActionButton";
import HashtagModal from "../../components/record/modals/HashtagModal";
import Dialog from "../../components/ui/Dialog";
import Select from "../../components/ui/Select";
import Combobox from "../../components/ui/Combobox";
import IconButton from "../../components/ui/IconButton";
import TagChip from "../../components/ui/TagChip";
import TextButton from "../../components/ui/TextButton";
import TextArea from "../../components/ui/TextArea";
import TextField from "../../components/ui/TextField";
import StepListItem from "../../components/record/StepListItem";
import UploadZone from "../../components/record/UploadZone";
import ResultFilePreview from "../../components/record/ResultFilePreview";

import aiResultPlaceholder from "../../assets/records/ai-result-placeholder.png";
import iconPlus from "../../assets/icons/IconPlus.svg";
import iconReset from "../../assets/icons/IconReset.svg";
import { ROUTES } from "../../routes";
import { useAutoSave } from "../../hooks/useAutoSave";
// 사용 도구 목록은 src/constants/tools.ts 에서 관리합니다. 도구 추가·수정은 그 파일을 수정하세요.
import { ALL_TOOL_OPTIONS } from "../../constants/tools";
import { ALLOWED_FILE_ACCEPT } from "../../constants/allowedFileTypes";
import type { VariationItem } from "../../types/recordCreation";
import { MOCK_HASHTAG_SUGGESTIONS } from "../../mocks/common";
import { MOCK_VARIATION_RECORD } from "../../mocks/variationRecord";
import {
  getActiveVariationDraftId,
  getVariationImageSrc,
  createVariationTextResult,
  getVariationResultType,
  getVariationValidationErrors,
  MIN_VARIATIONS,
  MAX_VARIATIONS,
  loadVariationDraft,
  saveVariationDraft,
  type VariationEditState,
} from "../../utils/variationDraft";
import { isWebUrl } from "../../utils/isWebUrl";
import { commitRecordDraft, discardRecordDraft } from "../../utils/recordDraftDB";

const categoryOptionsByType: Record<string, string[]> = {
  이미지: ["일러스트", "3D 이미지", "사진·실사", "그래픽·포스터", "캐릭터", "UI·디자인", "기타"],
  영상: ["숏폼·릴스", "애니메이션", "모션그래픽", "광고 영상", "튜토리얼 영상", "기타"],
  텍스트: ["글쓰기", "개발·코딩", "교육·학습", "기획·아이디어", "업무·문서", "리서치·분석", "마케팅·카피", "기타"],
  "결과물 링크": ["웹사이트", "서비스", "문서", "기타"],
  파일: ["문서", "프레젠테이션", "스프레드시트", "디자인 원본", "압축 파일", "기타"],
};

type Variation = VariationItem;

// 저장된 기록 없이 열었을 때 쓰는 편집 초기값
const EMPTY_EDIT_STATE: VariationEditState = {
  title: MOCK_VARIATION_RECORD.title,
  type: MOCK_VARIATION_RECORD.type,
  category: MOCK_VARIATION_RECORD.category,
  hashtags: MOCK_VARIATION_RECORD.hashtags,
  variations: MOCK_VARIATION_RECORD.variations,
  representativeId: null,
};

function getComparableEdit(edit: VariationEditState) {
  return JSON.stringify({
    title: edit.title,
    type: edit.type,
    category: edit.category,
    hashtags: edit.hashtags,
    representativeId: edit.representativeId,
    variations: edit.variations.map(({ file, ...variation }) => ({
      ...variation,
      file: file && [file.name, file.size, file.type, file.lastModified],
    })),
  });
}

type SortableVariationProps = {
  variation: Variation;
  index: number;
  active: boolean;
  showEmptyMark: boolean;
  onSelect: () => void;
  onDelete?: () => void;
};

function SortableVariation({
  variation,
  index,
  active,
  showEmptyMark,
  onSelect,
  onDelete,
}: SortableVariationProps) {
  const sortable = useSortable({ id: variation.id, index });

  return (
    <StepListItem
      sortableItemRef={sortable.ref as Ref<HTMLDivElement>}
      sortableHandleRef={sortable.handleRef as Ref<HTMLButtonElement>}
      className={sortable.isDragging ? "opacity-40" : ""}
      title={variation.title || "베리에이션 이름"}
      status={variation.title.trim() ? "filled" : "empty"}
      description={variation.tools.join(", ") || "사용 도구"}
      active={active}
      showNumber={false}
      badge={false}
      showCheckmark={false}
      showEmptyMark={showEmptyMark}
      handle
      thumbnailSrc={getVariationImageSrc(variation) || aiResultPlaceholder}
      onClick={onSelect}
      type="edit"
      trailingAction={Boolean(onDelete)}
      onDelete={onDelete}
    />
  );
}

export default function VariationRecordEditPage() {
  const navigate = useNavigate();
  const [draftId] = useState(getActiveVariationDraftId);
  const [isManualMode, setIsManualMode] = useState(false);
  const [initialEdit, setInitialEdit] = useState<VariationEditState>(EMPTY_EDIT_STATE);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "empty">(
    "loading",
  );

  const [variations, setVariations] = useState<Variation[]>([]);
  const [selectedVariationId, setSelectedVariationId] = useState("");
  const [title, setTitle] = useState("");
  const [type, setType] = useState("이미지");
  const [category, setCategory] = useState("");
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [resultInput, setResultInput] = useState<"text" | "link" | null>(null);
  const [fileError, setFileError] = useState("");
  const [showValidation, setShowValidation] = useState(false);
  const [checkedVariationIds, setCheckedVariationIds] = useState<Set<string>>(() => new Set());
  const [isAdvancing, setIsAdvancing] = useState(false);
  const [isHashtagModalOpen, setIsHashtagModalOpen] = useState(false);
  // [기록 정리하기] 탭을 눌렀을 때 표시하는 확인 모달
  const [isBackToOrganizeOpen, setIsBackToOrganizeOpen] = useState(false);
  const [activeVariationId, setActiveVariationId] = useState<string | null>(null);
  // 대표 결과물로 선택한 베리에이션. 한 번에 하나만 선택할 수 있음
  const [representativeId, setRepresentativeId] = useState<string | null>(null);
  const resultFileInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<"작업정보" | "생성모음">("작업정보");
  const sidebarScrollRef = useRef<HTMLDivElement>(null);
  const stickyHeaderRef = useRef<HTMLDivElement>(null);
  const workInfoSectionRef = useRef<HTMLElement>(null);
  const variationsSectionRef = useRef<HTMLElement>(null);

  const scrollToSection = (tab: "작업정보" | "생성모음") => {
    setActiveTab(tab);
    const container = sidebarScrollRef.current;
    const sticky = stickyHeaderRef.current;
    const target = tab === "작업정보" ? workInfoSectionRef.current : variationsSectionRef.current;
    if (!container || !target || !sticky) return;
    const containerTop = container.getBoundingClientRect().top;
    const targetTop = target.getBoundingClientRect().top;
    container.scrollBy({ top: targetTop - containerTop - sticky.offsetHeight, behavior: "smooth" });
  };

  const applyEditState = (edit: VariationEditState) => {
    setVariations(edit.variations);
    setSelectedVariationId(edit.variations[0]?.id ?? "");
    setTitle(edit.title);
    setType(edit.type);
    setCategory(edit.category);
    setHashtags(edit.hashtags);
    setRepresentativeId(edit.representativeId);
  };

  // 기록 정리(또는 입력) 화면에서 저장한 편집 값을 불러옴
  useEffect(() => {
    let cancelled = false;
    (draftId ? loadVariationDraft(draftId) : Promise.resolve(null))
      .then((draft) => {
        if (cancelled) return;
        const savedEdit = draft?.editState;
        const inputType = getVariationResultType(draft?.inputState?.files[0]);
        const edit = savedEdit
          ? {
              ...savedEdit,
              type: inputType || savedEdit.type,
              category: inputType && inputType !== savedEdit.type ? "" : savedEdit.category,
            }
          : EMPTY_EDIT_STATE;
        if (!edit) {
          setLoadState("empty");
          return;
        }
        setIsManualMode(draft?.inputState?.organizeMode === "manual");
        setInitialEdit(draft?.initialEditState ?? edit);
        applyEditState(edit);
        setLoadState("ready");
      })
      .catch((error) => {
        console.error("편집 내용을 불러오지 못했어요.", error);
        if (!cancelled) setLoadState("empty");
      });
    return () => {
      cancelled = true;
    };
  }, [draftId]);

  const showReset = getComparableEdit({ title, type, category, hashtags, variations, representativeId })
    !== getComparableEdit(initialEdit);

  const handleReset = () => {
    applyEditState(initialEdit);
    setFileError("");
    setShowValidation(false);
    setCheckedVariationIds(new Set());
    setActiveVariationId(null);
    setResultInput(null);
  };

  // 편집 내용 자동저장 (입력이 멈추고 2초 뒤). 개발용 예시 데이터로 열었을 때(기록 ID 없음)는 저장하지 않음
  const saveEdit = useCallback(async () => {
    if (!draftId) return;
    await saveVariationDraft(draftId, {
      editState: { title, type, category, hashtags, variations, representativeId },
    });
  }, [draftId, title, type, category, hashtags, variations, representativeId]);
  const { saveStatus, savedAtText, saveNow } = useAutoSave(
    saveEdit,
    loadState === "ready" && Boolean(draftId),
  );
  // 임시저장 모달에 채워 둘 작업 제목. null이면 모달이 닫힌 상태
  const [draftSaveTitle, setDraftSaveTitle] = useState<string | null>(null);
  const [isExitDialogOpen, setIsExitDialogOpen] = useState(false);
  const [leaveAfterSave, setLeaveAfterSave] = useState(false); // 임시저장을 마치면 홈으로 나갈지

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

  const selectedVariation =
    variations.find((v) => v.id === selectedVariationId) ?? variations[0];
  const activeVariation =
    variations.find((v) => v.id === activeVariationId) ?? null;

  const markVariationChecked = (id: string) => {
    if (!id) return;
    setCheckedVariationIds((current) => current.has(id) ? current : new Set([...current, id]));
  };

  const showVariationEmptyMark = (variation: Variation) =>
    checkedVariationIds.has(variation.id) &&
    (!variation.title.trim() || !variation.file?.size || !variation.prompt.trim());

  const selectVariation = (id: string) => {
    if (id !== selectedVariationId) markVariationChecked(selectedVariationId);
    setSelectedVariationId(id);
  };

  const updateVariation = (id: string, updates: Partial<Variation>) => {
    markVariationChecked(id);
    setVariations((prev) =>
      prev.map((v) => (v.id === id ? { ...v, ...updates } : v)),
    );
  };

  const handleAddVariation = () => {
    if (variations.length >= MAX_VARIATIONS) return;
    const newVariation: Variation = {
      id: crypto.randomUUID(),
      title: "",
      tools: [],
      imageSrc: "",
      prompt: "",
    };
    setVariations((prev) => [...prev, newVariation]);
    selectVariation(newVariation.id);
  };

  const handleDeleteVariation = (id: string) => {
    if (variations.length <= MIN_VARIATIONS) return;
    const idx = variations.findIndex((v) => v.id === id);
    const nextVariations = variations.filter((v) => v.id !== id);
    setVariations(nextVariations);
    if (representativeId === id) setRepresentativeId(null);
    if (selectedVariationId === id) {
      setSelectedVariationId(nextVariations[Math.max(0, idx - 1)]?.id ?? "");
    }
  };

  const handlePrevious = () => {
    if (isManualMode) {
      navigate(draftId ? ROUTES.variation.inputWithDraft(draftId) : ROUTES.variation.input);
      return;
    }
    setIsBackToOrganizeOpen(true);
  };

  // 편집한 내용을 저장하고 설정 및 미리보기 화면으로 이동
  const handleNext = async () => {
    const errors = getVariationValidationErrors({ title, type, category, variations });
    if (errors.length) {
      setShowValidation(true);
      setCheckedVariationIds(new Set(variations.map((variation) => variation.id)));
      return;
    }
    if (!draftId || isAdvancing) return;
    setIsAdvancing(true);
    try {
      await saveEdit();
      navigate(ROUTES.variation.settings);
    } catch (error) {
      console.error("다음 단계로 이동하기 전에 저장하지 못했어요.", error);
    } finally {
      setIsAdvancing(false);
    }
  };

  const validationErrors = getVariationValidationErrors({ title, type, category, variations });
  const isFormValid = validationErrors.length === 0;
  const titleError = showValidation && !title.trim() ? "작업 제목을 입력해주세요." : "";
  const categoryError =
    showValidation && !categoryOptionsByType[type]?.includes(category)
      ? "세부 카테고리를 선택해주세요."
      : "";
  const selectedVariationFileError =
    showValidation && !selectedVariation?.file?.size
      ? "결과물을 등록해주세요."
      : "";

  const replaceResult = (file: File) => {
    if (!selectedVariation) return;
    if (!file.size || getVariationResultType(file) !== type) {
      setFileError(`내용이 있는 ${type} 유형의 결과물을 등록해주세요.`);
      return;
    }
    setFileError("");
    updateVariation(selectedVariation.id, { file, imageSrc: "" });
  };

  const openResultInput = () => {
    if (type === "텍스트") setResultInput("text");
    else if (type === "결과물 링크") setResultInput("link");
    else resultFileInputRef.current?.click();
  };

  if (loadState !== "ready") {
    return (
      <main className="flex min-h-dvh flex-col items-start gap-moaft-gap-s bg-surface-subtle p-moaft-padding-xl">
        <p className="typo-ko-body-regular text-fg-neutral-description">
          {loadState === "loading"
            ? "편집할 내용을 불러오는 중이에요."
            : "편집할 기록이 없어요. 결과물을 올리고 다시 시작해주세요."}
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
          breadcrumbType="step2"
          onBackClick={handleRequestExit}
          onStep1Click={() => setIsBackToOrganizeOpen(true)}
          onSaveClick={() => void openDraftSave()}
          saveStatus={saveStatus}
          savedAtText={savedAtText}
        />

        <div className="flex min-h-0 flex-1">
          {/* 왼쪽 사이드 패널 */}
          <aside className="flex w-[400px] shrink-0 flex-col bg-surface-light">
            <div
              ref={sidebarScrollRef}
              className="min-h-0 flex-1 overflow-y-auto px-moaft-padding-xl pb-moaft-padding-l [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              onWheel={(e) => e.currentTarget.scrollBy({ top: e.deltaY })}
            >
              {/* Sticky 헤더: 타이틀 + 앵커 탭 */}
              <div ref={stickyHeaderRef} className="sticky top-0 z-10 bg-surface-light pb-moaft-padding-s pt-moaft-padding-xxl">
                <div className="flex items-start justify-between gap-moaft-gap-s">
                  <div className="flex flex-col gap-moaft-gap-s">
                    <h2 className="typo-ko-heading-2-semibold text-fg-neutral-title">
                      전체 편집
                    </h2>
                    <p className="typo-ko-body-regular text-fg-neutral-caption">
                      작업 내용을 확인하고 정리하세요
                    </p>
                  </div>
                  {showReset && (
                    <TextButton
                      label="초기화"
                      trailingIcon={<img src={iconReset} alt="" />}
                      onClick={handleReset}
                    />
                  )}
                </div>
                {/* AnchorNavigation */}
                <div className="mt-moaft-gap-m flex gap-moaft-gap-xs py-moaft-padding-xs">
                  <button
                    type="button"
                    onClick={() => scrollToSection("작업정보")}
                    className={`flex h-10 items-center justify-center rounded-full px-moaft-padding-l typo-ko-body-medium whitespace-nowrap ${
                      activeTab === "작업정보"
                        ? "bg-fill-tertiary-default text-fg-neutral-inverse"
                        : "bg-fill-tertiary-inverse text-fg-neutral-description"
                    }`}
                  >
                    작업 정보
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection("생성모음")}
                    className={`flex h-10 items-center justify-center rounded-full px-moaft-padding-l typo-ko-body-medium whitespace-nowrap ${
                      activeTab === "생성모음"
                        ? "bg-fill-tertiary-default text-fg-neutral-inverse"
                        : "bg-fill-tertiary-inverse text-fg-neutral-description"
                    }`}
                  >
                    생성 모음
                  </button>
                </div>
              </div>

              <section ref={workInfoSectionRef as React.RefObject<HTMLElement>} className="mt-moaft-gap-m flex flex-col gap-[24px]">
                <TextField
                  id="variation-title"
                  label="작업 제목"
                  value={title}
                  onChange={setTitle}
                  maxLength={40}
                  errorMessage={titleError}
                  showCaption
                />

                <div className="grid grid-cols-[128px_minmax(0,1fr)] gap-moaft-gap-s">
                  <Select
                    label="유형"
                    placeholder="유형 선택"
                    options={type ? [{ label: type, value: type }] : []}
                    value={type || null}
                    onChange={() => {}}
                    disabled
                    showCaption={false}
                  />
                  <Select
                    label="세부 카테고리"
                    placeholder="세부 카테고리 선택"
                    options={(categoryOptionsByType[type] ?? []).map((opt) => ({
                      label: opt,
                      value: opt,
                    }))}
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
                          setHashtags((h) => h.filter((t) => t !== tag))
                        }
                      />
                    ))}
                    {hashtags.length < 5 && (
                      <IconButton
                        icon={<img src={iconPlus} alt="" aria-hidden="true" className="brightness-0 invert" />}
                        variant="fill"
                        size="S"
                        ariaLabel="해시태그 추가"
                        onClick={() => setIsHashtagModalOpen(true)}
                      />
                    )}
                  </div>
                </section>
              </section>

              <section ref={variationsSectionRef as React.RefObject<HTMLElement>} className="mt-moaft-gap-xl flex flex-col gap-moaft-gap-m">
                <div className="flex items-center justify-between">
                  <h3 className="typo-ko-label-2-regular text-fg-neutral-description">
                    생성모음 {variations.length}개
                  </h3>
                </div>

                <DragDropProvider
                  key={variations.map((v) => v.id).join("-")}
                  onDragStart={(event) => {
                    const source = event.operation.source;
                    if (!source) return;
                    setActiveVariationId(String(source.id));
                  }}
                  onDragEnd={(event) => {
                    setActiveVariationId(null);
                    if (event.canceled) return;
                    const { source } = event.operation;
                    if (!isSortable(source)) return;
                    const { initialIndex, index } = source;
                    if (initialIndex === index) return;
                    setVariations((currentVariations) => {
                      const moved = currentVariations[initialIndex];
                      if (!moved) return currentVariations;
                      const remaining = currentVariations.filter(
                        (_, i) => i !== initialIndex,
                      );
                      return [
                        ...remaining.slice(0, index),
                        moved,
                        ...remaining.slice(index),
                      ];
                    });
                  }}
                >
                  <div className="flex flex-col gap-moaft-gap-s">
                    {variations.map((variation, index) => (
                      <SortableVariation
                        key={variation.id}
                        variation={variation}
                        index={index}
                        active={selectedVariationId === variation.id}
                        showEmptyMark={showVariationEmptyMark(variation)}
                        onSelect={() => {
                          selectVariation(variation.id);
                          setFileError("");
                        }}
                        onDelete={variations.length > MIN_VARIATIONS ? () => handleDeleteVariation(variation.id) : undefined}
                      />
                    ))}
                  </div>

                  <DragOverlay dropAnimation={{ duration: 180, easing: "ease-out" }}>
                    {activeVariation ? (
                      <StepListItem
                        className="w-[352px] shadow-lg"
                        title={activeVariation.title || "베리에이션 이름"}
                        description={activeVariation.tools.join(", ") || "사용 도구"}
                        active={selectedVariationId === activeVariation.id}
                        showNumber={false}
                        badge={false}
                        showCheckmark={false}
                        showEmptyMark={showVariationEmptyMark(activeVariation)}
                        handle={false}
                        type="edit"
                        trailingAction={false}
                      />
                    ) : null}
                  </DragOverlay>
                </DragDropProvider>

                <ActionButton
                  label="추가하기"
                  variant="tertiary"
                  size="S"
                  fullWidth
                  disabled={variations.length >= MAX_VARIATIONS}
                  onClick={handleAddVariation}
                  trailingIcon={
                    <img src={iconPlus} alt="" aria-hidden="true" className="size-5" />
                  }
                />
              </section>
            </div>

            <div className="flex gap-moaft-gap-s bg-surface-light px-moaft-padding-xl pb-moaft-padding-xxl pt-moaft-padding-m">
              <ActionButton
                label="이전"
                variant="tertiary"
                fullWidth
                onClick={handlePrevious}
              />
              <ActionButton
                label="다음"
                variant="primary"
                fullWidth
                disabled={!draftId || isAdvancing || (showValidation && !isFormValid)}
                onClick={() => void handleNext()}
              />
            </div>
          </aside>

          {/* 오른쪽 콘텐츠 영역 */}
          <main
            className="min-h-0 min-w-0 flex-1 overflow-y-auto px-moaft-padding-xxl py-moaft-padding-xxl"
            onWheel={(e) => e.currentTarget.scrollBy({ top: e.deltaY })}
          >
            {selectedVariation && (
              <div className="flex flex-col gap-moaft-gap-l">
                <div className="flex items-start gap-moaft-gap-m">
                  <div className="w-[280px] shrink-0">
                    <Combobox
                      label="사용 도구"
                      options={ALL_TOOL_OPTIONS}
                      value={selectedVariation.tools}
                      onChange={(value) =>
                        updateVariation(selectedVariation.id, { tools: value })
                      }
                      selection="multiple"
                      placeholder="도구를 선택하세요"
                      freeEntry
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <TextField
                      id="variation-name"
                      label="베리에이션 이름"
                      value={selectedVariation.title}
                      onChange={(value) =>
                        updateVariation(selectedVariation.id, { title: value })
                      }
                      maxLength={40}
                      errorMessage={
                        showValidation && !selectedVariation.title.trim()
                          ? "베리에이션 이름을 입력해주세요."
                          : ""
                      }
                      showCaption
                    />
                  </div>
                </div>

                <div className="grid grid-cols-[minmax(0,1fr)_500px] items-start gap-moaft-gap-l">
                  <section className="flex min-w-0 flex-col gap-moaft-gap-m">
                    <h3 className="typo-ko-body-regular text-fg-neutral-description">
                      결과물
                    </h3>
                    <div className={`h-[540px] w-full overflow-hidden rounded-moaft-m bg-fill-tertiary-assistive ${
                      selectedVariationFileError ? "border border-fg-system-default" : ""
                    }`}>
                      {selectedVariation.file || selectedVariation.imageSrc ? (
                        <ResultFilePreview
                          file={selectedVariation.file}
                          src={selectedVariation.file ? undefined : selectedVariation.imageSrc}
                          variationType={getVariationResultType(selectedVariation.file)}
                          alt={`${selectedVariation.title || "베리에이션"} 결과물`}
                          onChangeFile={openResultInput}
                          representative={{
                            checked: representativeId === selectedVariation.id,
                            onChange: (checked) => setRepresentativeId(checked ? selectedVariation.id : null),
                          }}
                        />
                      ) : type === "텍스트" || type === "결과물 링크" ? (
                        <div className="flex h-full items-center justify-center">
                          <ActionButton label={type === "텍스트" ? "텍스트 내용 추가" : "링크 추가"} onClick={openResultInput} />
                        </div>
                      ) : (
                        <UploadZone
                          title="결과물을 업로드하세요"
                          accept={ALLOWED_FILE_ACCEPT}
                          onFilesSelect={([file]) => {
                            if (file) replaceResult(file);
                          }}
                        />
                      )}
                    </div>
                    <input
                      ref={resultFileInputRef}
                      type="file"
                      accept={ALLOWED_FILE_ACCEPT}
                      className="hidden"
                      onChange={(event) => {
                        const file = event.currentTarget.files?.[0];
                        if (file) replaceResult(file);
                        event.currentTarget.value = "";
                      }}
                    />
                    {(selectedVariationFileError || fileError) && (
                      <p role="alert" className="typo-ko-label-2-regular text-fg-system-default">
                        {selectedVariationFileError || fileError}
                      </p>
                    )}
                  </section>

                  <section className="flex w-[500px] flex-col gap-moaft-gap-m">
                    <h3 className="typo-ko-body-regular text-fg-neutral-description">
                      <label htmlFor="variation-prompt">프롬프트</label>
                    </h3>
                    <TextArea
                      id="variation-prompt"
                      label="프롬프트"
                      showLabel={false}
                      value={selectedVariation.prompt}
                      onChange={(value) =>
                        updateVariation(selectedVariation.id, { prompt: value })
                      }
                      placeholder="프롬프트를 입력하세요"
                      errorMessage={
                        showValidation && !selectedVariation.prompt.trim()
                          ? "프롬프트를 입력해주세요."
                          : ""
                      }
                      showCaption
                    />
                  </section>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {resultInput && (
        <AiMaterialInputModal
          type={resultInput}
          description={resultInput === "link" ? "결과물 링크를 추가해주세요" : "결과물 텍스트를 입력해주세요"}
          validate={(value) => resultInput === "link" && !isWebUrl(value)
            ? "http:// 또는 https://로 시작하는 링크를 입력해주세요." : ""}
          onConfirm={(value) => {
            replaceResult(createVariationTextResult(resultInput, value));
            setResultInput(null);
          }}
          onClose={() => setResultInput(null)}
        />
      )}

      {isBackToOrganizeOpen && (
        <Dialog
          type="confirm"
          title="기록 정리로 돌아가시겠어요?"
          description="현재 내용 편집 단계에서의 수정사항은 반영되지 않아요."
          primaryLabel="실행하기"
          onPrimaryClick={() =>
            navigate(
              draftId
                ? ROUTES.variation.inputWithDraft(draftId)
                : ROUTES.variation.input,
            )
          }
          onClose={() => setIsBackToOrganizeOpen(false)}
        />
      )}

      <HashtagModal
        open={isHashtagModalOpen}
        confirmedHashtags={hashtags}
        suggestions={MOCK_HASHTAG_SUGGESTIONS}
        onConfirm={(tags) => {
          setHashtags(tags);
          setIsHashtagModalOpen(false);
        }}
        onClose={() => setIsHashtagModalOpen(false)}
      />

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
