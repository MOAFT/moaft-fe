// 기록하기 화면 주소 모음. 주소를 바꿀 때는 이 파일만 수정하면 됨
export const ROUTES = {
  // 제작 과정 기록하기: 자료 입력 → 기록 정리하기 → 내용 편집하기 → 설정 및 미리보기
  process: {
    input: "/records/process/new",
    inputWithDraft: (draftId: string) =>
      `/records/process/new?draftId=${encodeURIComponent(draftId)}`,
    aiReview: "/records/process/new/ai-review",
    edit: "/records/process/new/edit",
    settings: "/records/process/new/settings",
  },

  // 생성 모음 기록하기: 자료 입력 → 기록 정리하기 → 내용 편집하기 → 설정 및 미리보기
  variation: {
    input: "/records/variation/new",
    aiReview: "/records/variation/new/ai-review",
    edit: "/records/variation/new/edit",
    settings: "/records/variation/new/settings",
  },

  // 저장된 기록 상세·수정
  record: {
    detailPattern: "/records/:recordId",
    editPattern: "/records/:recordId/edit",
    detail: (recordId: string) => `/records/${recordId}`,
    edit: (recordId: string) => `/records/${recordId}/edit`,
  },
} as const;
