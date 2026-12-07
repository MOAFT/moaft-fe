import { getRecordDraft, updateRecordDraft } from "./recordDraftDB";
import type { VariationItem } from "../types/recordCreation";
import type { AiRecord } from "../components/record/AiRecordList";

// 생성 모음 기록하기에서 지금 작성 중인 기록의 ID를 담아 두는 키 (탭을 닫으면 사라짐)
const ACTIVE_VARIATION_DRAFT_ID_KEY = "moaft-active-variation-draft-id";

// 입력 화면에서 저장하는 값
export type VariationInputState = {
  organizeMode: "ai" | "manual";
  aiSummary: string;
  aiRecords: AiRecord[]; // AI 분석에 함께 쓸 자료 목록
  files: File[];
};

// 기록 정리(AI 분석 결과) 화면에서 저장하는 값
export type VariationReviewState = {
  variations: VariationItem[]; // 분석으로 정리된 베리에이션 전체
  checkedIds: string[]; // 기록으로 남기기로 선택한 베리에이션
};

// 내용 편집 화면에서 저장하는 값
export type VariationEditState = {
  title: string;
  type: string;
  category: string;
  hashtags: string[];
  variations: VariationItem[];
  representativeId: string | null; // 대표 결과물
};

// 설정 및 미리보기 화면에서 저장하는 값
export type VariationSettingsState = {
  isPublic: boolean;
  allowCopy: boolean;
  uploadedAt?: string; // 업로드를 마친 시각. 있으면 저장된 기록으로 봄
};

export type VariationDraft = {
  kind: "variation";
  draftTitle?: string; // 임시저장 모달에서 정한 작업 제목
  inputState?: VariationInputState;
  reviewState?: VariationReviewState;
  editState?: VariationEditState;
  settingsState?: VariationSettingsState;
};

// 지금 작성 중인 기록 ID를 기억해서, 이후 화면들이 같은 기록을 이어서 쓰도록 함
export function setActiveVariationDraftId(id: string) {
  sessionStorage.setItem(ACTIVE_VARIATION_DRAFT_ID_KEY, id);
}

export function getActiveVariationDraftId(): string | null {
  return sessionStorage.getItem(ACTIVE_VARIATION_DRAFT_ID_KEY);
}

export function clearActiveVariationDraftId() {
  sessionStorage.removeItem(ACTIVE_VARIATION_DRAFT_ID_KEY);
}

// 저장된 생성 모음 기록을 불러옴. 없거나 생성 모음 기록이 아니면 null
export async function loadVariationDraft(
  id: string,
): Promise<(VariationDraft & { updatedAt: string }) | null> {
  const saved = await getRecordDraft<VariationDraft>(id);
  if (!saved || saved.data.kind !== "variation") return null;
  return { ...saved.data, updatedAt: saved.updatedAt };
}

// 전달한 화면 값만 바꿔서 저장 (다른 화면 값은 그대로 둠)
export function saveVariationDraft(
  id: string,
  patch: Partial<Omit<VariationDraft, "kind">>,
): Promise<void> {
  return updateRecordDraft(id, (current) => ({
    ...current,
    ...patch,
    kind: "variation",
  }));
}

// 파일로 만든 이미지 주소를 파일마다 한 번만 만들어 재사용
const fileUrls = new WeakMap<File, string>();

export function getVariationImageSrc(variation: VariationItem): string {
  if (!variation.file) return variation.imageSrc;
  let url = fileUrls.get(variation.file);
  if (!url) {
    url = URL.createObjectURL(variation.file);
    fileUrls.set(variation.file, url);
  }
  return url;
}

// 저장 시각을 2026.12.23 형식으로 바꿈
export function formatRecordDate(value?: string): string {
  const date = value ? new Date(value) : new Date();
  const safeDate = Number.isNaN(date.getTime()) ? new Date() : date;
  return new Intl.DateTimeFormat("sv-SE").format(safeDate).split("-").join(".");
}

// 설정 및 미리보기, 기록 상세 화면에서 보여줄 기록 값
export type VariationRecordView = {
  title: string;
  type: string;
  category: string;
  hashtags: string[];
  variations: VariationItem[];
  isPublic: boolean;
  allowCopy: boolean;
  date: string; // 2026.12.23 형식
};

// 저장된 생성 모음 기록을 화면용 값으로 불러옴. 편집 내용이 없으면 null
export async function loadVariationRecordView(
  id: string | null,
): Promise<VariationRecordView | null> {
  if (!id) return null;
  const draft = await loadVariationDraft(id);
  const edit = draft?.editState;
  if (!draft || !edit) return null;
  return {
    title: edit.title || "제목 없는 기록",
    type: edit.type || "이미지",
    category: edit.category,
    hashtags: edit.hashtags,
    variations: edit.variations,
    isPublic: draft.settingsState?.isPublic ?? true,
    allowCopy: draft.settingsState?.allowCopy ?? false,
    date: formatRecordDate(draft.settingsState?.uploadedAt ?? draft.updatedAt),
  };
}
