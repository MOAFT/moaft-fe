import type { ReferenceRecord } from "../components/record/modals/RecordReferenceModal";

// [API 연결] 실제 AI 분석 API 응답 상태로 교체합니다.
// "failed"로 바꾸면 분석 실패 화면을 확인할 수 있어요. (제작 과정·생성 모음 입력 화면 공통)
export const MOCK_ANALYSIS_RESULT: "completed" | "failed" = "completed";

// [API 연결] 서버 해시태그 추천 결과로 교체합니다. (제작 과정·생성 모음 편집 화면 공통)
export const MOCK_HASHTAG_SUGGESTIONS = [
  "브랜드매거진",
  "브랜드",
  "브랜딩",
  "포스터",
  "레이아웃",
  "일러스트",
  "디자인",
  "AI",
  "이미지",
  "캐릭터",
  "UI",
  "광고",
  "마케팅",
  "컨텐츠",
];

// [API 연결] 내 최근 기록 목록 API로 교체합니다. (참조 기록 추가 모달)
export const MOCK_RECENT_REFERENCE_RECORDS: ReferenceRecord[] = [
  { id: "mock-1", title: "작업 타이틀", date: "2026.11.20" },
  { id: "mock-2", title: "AI 프롬프트 디자인", date: "2026.11.18" },
  { id: "mock-3", title: "UI 컴포넌트 개선", date: "2026.11.15" },
];

// [API 연결] 로그인한 사용자 정보로 교체합니다. (기록 정보 카드의 작성자 아이디)
export const MOCK_CURRENT_USER_ID = "유저 아이디";

// [API 연결] 기록의 실제 북마크 수로 교체합니다. (기록 상세 헤더)
export const MOCK_BOOKMARK_COUNT = 23;
