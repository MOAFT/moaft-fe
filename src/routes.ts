// 기록하기 화면 주소 모음. 주소를 바꿀 때는 이 파일만 수정하면 됨
export const ROUTES = {
  // 기록하기 화면의 [<]를 누르면 나가는 곳
  home: "/home",

  // 제작 과정 기록하기: 자료 입력 → 기록 정리하기 → 내용 편집하기 → 설정 및 미리보기
  process: {
    input: "/records/process/new",
    inputWithDraft: (draftId: string) =>
      `/records/process/new?draftId=${encodeURIComponent(draftId)}`,
    aiReview: "/records/process/new/ai-review",
    edit: "/records/process/new/edit",
    settings: "/records/process/new/settings",

    // 저장된 제작 과정 기록 상세·수정
    detailPattern: "/records/process/:recordId",
    editPattern: "/records/process/:recordId/edit",
    detail: (recordId: string) => `/records/process/${recordId}`,
    recordEdit: (recordId: string) => `/records/process/${recordId}/edit`,

    // 다른 사람에게 보내는 공유 기록
    sharePattern: "/share/process/:shareId",
    share: (shareId: string) => `/share/process/${shareId}`,
  },

  // 생성 모음 기록하기: 자료 입력 → 기록 정리하기 → 내용 편집하기 → 설정 및 미리보기
  variation: {
    input: "/records/variation/new",
    inputWithDraft: (draftId: string) =>
      `/records/variation/new?draftId=${encodeURIComponent(draftId)}`,
    aiReview: "/records/variation/new/ai-review",
    edit: "/records/variation/new/edit",
    settings: "/records/variation/new/settings",

    // 저장된 생성 모음 기록 상세·수정 (화면 준비 전까지 임시 화면 연결)
    detailPattern: "/records/variation/:recordId",
    editPattern: "/records/variation/:recordId/edit",
    detail: (recordId: string) => `/records/variation/${recordId}`,
    recordEdit: (recordId: string) => `/records/variation/${recordId}/edit`,

    // 다른 사람에게 보내는 공유 기록
    sharePattern: "/share/variation/:shareId",
    share: (shareId: string) => `/share/variation/${shareId}`,
  },
} as const;
