import { getRecordDraft, updateRecordDraft } from "./recordDraftDB";
import type { VariationItem } from "../types/recordCreation";
import iconFile from "../assets/icons/IconFile.svg";
import iconLink from "../assets/icons/IconLink.svg";
import iconText from "../assets/icons/IconText.svg";
import type { AiRecord } from "../components/record/AiRecordList";

// 생성 모음 기록하기에서 지금 작성 중인 기록의 ID를 담아 두는 키 (탭을 닫으면 사라짐)
const ACTIVE_VARIATION_DRAFT_ID_KEY = "moaft-active-variation-draft-id";

export const MIN_VARIATIONS = 2;
export const MAX_VARIATIONS = 10;

export function getVariationResultType(file?: File): string {
  if (!file) return "";
  if (file.type === "text/uri-list") return "결과물 링크";
  if (file.type === "text/plain" || (!file.type && /\.txt$/i.test(file.name))) return "텍스트";
  if (file.type.startsWith("image/") || (!file.type && /\.(avif|gif|jpe?g|png|svg|webp|bmp|ico)$/i.test(file.name))) return "이미지";
  if (file.type.startsWith("video/") || (!file.type && /\.(mp4|m4v|mov|webm|ogv)$/i.test(file.name))) return "영상";
  return "파일";
}

export function createVariationTextResult(type: "text" | "link", value: string): File {
  return type === "text"
    ? new File([value], value.split("\n")[0].slice(0, 40), { type: "text/plain" })
    : new File([value], value, { type: "text/uri-list" });
}

export function getVariationValidationErrors(
  record: Pick<VariationEditState, "title" | "type" | "category" | "variations">,
): string[] {
  const errors: string[] = [];
  if (!record.title.trim()) errors.push("작업 제목을 입력해주세요.");
  if (!record.type) errors.push("결과물 유형을 확인해주세요.");
  if (!record.category.trim()) errors.push("세부 카테고리를 선택해주세요.");
  if (record.variations.length < MIN_VARIATIONS || record.variations.length > MAX_VARIATIONS) {
    errors.push("결과물은 2~10개 등록해주세요.");
  }
  record.variations.forEach((variation, index) => {
    const missing: string[] = [];
    if (!variation.title.trim()) missing.push("이름");
    if (!variation.file?.size) missing.push("결과물");
    if (!variation.prompt.trim()) missing.push("프롬프트");
    if (missing.length) errors.push(`결과물 ${index + 1}의 필수 항목을 입력해주세요. (${missing.join(", ")})`);
    if (variation.file && getVariationResultType(variation.file) !== record.type) {
      errors.push(`결과물 ${index + 1}의 유형을 ${record.type} 유형으로 맞춰주세요.`);
    }
  });
  return errors;
}

// 입력 화면에서 저장하는 값
export type VariationInputState = {
  organizeMode: "ai" | "manual" | null;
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
  initialEditState?: VariationEditState;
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
  signal?: AbortSignal,
): Promise<void> {
  return updateRecordDraft(id, (current) => ({
    ...current,
    ...patch,
    // 입력 또는 분석 결과에서 편집으로 처음 넘어갈 때만 초기화 기준을 저장한다.
    ...(patch.editState && (patch.inputState || (patch.reviewState && !current.initialEditState))
      ? { initialEditState: patch.editState }
      : {}),
    ...(patch.settingsState && {
      settingsState: {
        ...(current.settingsState as VariationSettingsState | undefined),
        ...patch.settingsState,
      },
    }),
    kind: "variation",
  }), signal);
}

// 파일로 만든 이미지 주소를 파일마다 한 번만 만들어 재사용
const fileUrls = new WeakMap<File, string>();

export function getVariationImageSrc(
  variation: VariationItem,
  getImageFileSrc = getCachedImageFileSrc,
): string {
  if (!variation.file) return variation.imageSrc;
  const type = getVariationResultType(variation.file);
  if (type === "텍스트") return iconText;
  if (type === "결과물 링크") return iconLink;
  if (type !== "이미지") return iconFile;
  return getImageFileSrc(variation.file);
}

function getCachedImageFileSrc(file: File): string {
  let url = fileUrls.get(file);
  if (!url) {
    url = URL.createObjectURL(file);
    fileUrls.set(file, url);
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
  return draft ? toVariationRecordView(draft, draft.updatedAt) : null;
}

// 공유 화면은 업로드가 확정된 공개 기록만 조회합니다.
export async function loadSharedVariationRecord(
  id: string,
): Promise<VariationRecordView | null> {
  if (!id) return null;
  const saved = await getRecordDraft<VariationDraft>(id, "saved");
  const draft = saved?.data;
  if (
    !draft ||
    draft.kind !== "variation" ||
    !draft.settingsState?.uploadedAt ||
    !draft.settingsState.isPublic
  ) {
    return null;
  }
  return toVariationRecordView(draft, saved.updatedAt);
}

function toVariationRecordView(
  draft: VariationDraft,
  updatedAt: string,
): VariationRecordView | null {
  const edit = draft.editState;
  if (!edit) return null;
  return {
    title: edit.title,
    type: edit.type,
    category: edit.category,
    hashtags: edit.hashtags,
    variations: edit.variations,
    isPublic: draft.settingsState?.isPublic ?? false,
    allowCopy: draft.settingsState?.allowCopy ?? false,
    date: formatRecordDate(draft.settingsState?.uploadedAt ?? updatedAt),
  };
}
