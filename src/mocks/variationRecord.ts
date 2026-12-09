import type { VariationItem } from "../types/recordCreation";

import aiResultPlaceholder from "../assets/records/ai-result-placeholder.png";

// 생성 모음 기록하기 화면 확인용 예시 데이터
// - 실제 흐름에서는 입력 화면에서 올린 파일로 만든 값이 브라우저 저장소를 통해 다음 화면으로 이어져요.
// - 아래 값은 (1) AI 분석 결과를 흉내 낼 때, (2) 개발 모드에서 저장된 기록 없이 화면을 바로 열었을 때 쓰여요.

const MOCK_TOOLS = ["ChatGPT", "Midjourney", "DALL·E", "Stable Diffusion", "Claude"];

const MOCK_PROMPTS = [
  "Festival poster for university students, energetic and playful mood, bold typography, bright colors --ar 3:4",
  "같은 구도를 유지하고 색감만 파스텔 톤으로 바꿔 주세요. 배경은 단순하게 정리해 주세요.",
  "인물 비중을 줄이고 제목 글자를 더 크게 강조한 버전으로 만들어 주세요.",
  "밤 분위기로 바꾸고 조명 효과를 추가해 주세요. 전체 대비는 조금 높여 주세요.",
  "흑백 버전으로 만들고 포인트 색은 보라색 하나만 사용해 주세요.",
];

// [API 연결] 서버 AI 분석 결과로 교체합니다.
// 입력 화면에서 올린 파일마다 이름·도구·프롬프트를 채운 베리에이션을 만들어요.
export function createMockVariationAnalysis(files: File[]): VariationItem[] {
  return files.map((file, index) => ({
    id: crypto.randomUUID(),
    title: `베리에이션 이름 ${String(index + 1).padStart(2, "0")}`,
    tools: [MOCK_TOOLS[index % MOCK_TOOLS.length]],
    imageSrc: aiResultPlaceholder,
    file,
    prompt: MOCK_PROMPTS[index % MOCK_PROMPTS.length],
  }));
}

// 기록 정리 화면을 저장된 기록 없이 열었을 때 보여주는 분석 결과
export const MOCK_VARIATION_ANALYSIS: VariationItem[] = MOCK_PROMPTS.map(
  (prompt, index) => ({
    id: `mock-v-${index + 1}`,
    title: `베리에이션 이름 ${String(index + 1).padStart(2, "0")}`,
    tools: [MOCK_TOOLS[index]],
    imageSrc: aiResultPlaceholder,
    prompt,
  }),
);

// 설정 및 미리보기, 기록 상세 화면을 저장된 기록 없이 열었을 때 보여주는 기록
export const MOCK_VARIATION_RECORD = {
  title: "작업 제목",
  type: "이미지",
  category: "일러스트",
  hashtags: ["브랜드매거진", "브랜드", "브랜딩"],
  isPublic: false,
  allowCopy: false,
  variations: MOCK_VARIATION_ANALYSIS.slice(0, 3),
  date: "2026.12.23",
};

// 내용 편집 화면을 저장된 기록 없이 열었을 때 채워 두는 빈 베리에이션
export const MOCK_EMPTY_VARIATIONS: VariationItem[] = [1, 2, 3].map((n) => ({
  id: `mock-empty-${n}`,
  title: "",
  tools: [],
  imageSrc: aiResultPlaceholder,
  prompt: "",
}));
