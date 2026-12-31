import type {
  ProcessRecordReviewState,
  ProcessPreviewStep,
  ProcessStep,
  PromptCardData,
  ReviewCandidate,
} from "../types/recordCreation";

import aiResultPlaceholder from "../assets/records/ai-result-placeholder.png";

type MockProcessStep = ProcessStep & {
  image?: string;
  promptCards?: PromptCardData[];
  isFinal?: boolean;
};

const KEYWORD_PROMPT =
  "행사 포스터에 들어갈 핵심 키워드를 5개로 정리해 주세요. 대상은 20대 대학생이고, 분위기는 가볍고 에너지 있게 맞춰 주세요. 키워드마다 한 줄 설명도 붙여 주세요.";

// [API 연결] 제작 과정 기록 데이터가 연결되기 전까지 화면 확인용으로 쓰는 예시 데이터
// 개발 모드에서 주소의 기록 ID로 저장된 기록을 찾지 못하면 이 데이터를 보여줍니다.
export const MOCK_PROCESS_RECORD = {
  title: "대학 축제 포스터 제작 과정",
  type: "이미지",
  category: "포스터",
  hashtags: ["축제", "포스터", "브랜딩"],
  isPublic: true,
  allowCopy: true,
  steps: [
    {
      id: "mock-step-1",
      title: "키워드 정리",
      tool: ["ChatGPT"],
      image: aiResultPlaceholder,
      promptCards: [
        {
          id: "mock-card-1",
          type: "prompt",
          description: "행사 성격과 대상을 기준으로 핵심 키워드를 좁히는 단계예요.",
          prompt: KEYWORD_PROMPT,
        },
        {
          id: "mock-card-2",
          type: "description-only",
          description: "나온 키워드 중 축제 분위기와 맞는 3개를 골랐어요.",
        },
      ],
    },
    {
      id: "mock-step-2",
      title: "시안 생성",
      tool: ["Midjourney"],
      image: aiResultPlaceholder,
      promptCards: [
        {
          id: "mock-card-3",
          type: "prompt",
          description: "고른 키워드로 포스터 시안을 여러 장 만들었어요.",
          prompt:
            "Festival poster for university students, energetic and playful mood, bold typography, bright colors --ar 3:4",
        },
      ],
    },
    {
      id: "mock-step-3",
      title: "레이아웃 조정",
      tool: ["Figma"],
      image: aiResultPlaceholder,
      promptCards: [
        {
          id: "mock-card-4",
          type: "description-only",
          description: "시안을 바탕으로 제목과 일정 정보의 위치를 다시 잡았어요.",
        },
      ],
    },
    {
      id: "mock-step-4",
      title: "타이포 보정",
      tool: ["Claude", "Figma"],
      image: aiResultPlaceholder,
      promptCards: [],
    },
    {
      id: "mock-final",
      title: "최종 결과물",
      tool: [],
      image: aiResultPlaceholder,
      isFinal: true,
    },
  ] satisfies MockProcessStep[],
};

// ===== 제작 과정 AI 분석 예시 데이터 =====
// [API 연결] 서버 AI 분석 결과로 교체합니다.
const MOCK_PROCESS_PREVIEW_STEPS: ProcessPreviewStep[] = [
  {
    id: "final",
    title: "최종 결과물",
    tool: "사용 도구",
    isFinal: true,
  },
  { id: "step-1", title: "키워드 정리", tool: "사용 도구" },
  { id: "step-2", title: "시안 생성", tool: "사용 도구" },
  { id: "step-3", title: "레이아웃 조정", tool: "사용 도구" },
  { id: "step-4", title: "타이포 보정", tool: "사용 도구" },
  { id: "step-5", title: "정리", tool: "사용 도구" },
];

const createPromptCards = (
  id: string,
  description: string,
  prompt: string,
): PromptCardData[] => [
  {
    id: `${id}-prompt`,
    type: "prompt",
    description,
    prompt,
  },
  {
    id: `${id}-description`,
    type: "description-only",
    description,
  },
];

// 서버 분석 기능을 연결하면 아래 예시 후보 대신 서버가 돌려준 후보를 사용
const MOCK_PROCESS_REVIEW_CANDIDATES: Record<string, ReviewCandidate[]> = {
  "step-1": [
    {
      image: aiResultPlaceholder,
      promptCards: createPromptCards(
        "keyword-1",
        "행사 성격과 대상을 기준으로 핵심 키워드를 좁히는 단계예요.",
        "행사 포스터에 들어갈 핵심 키워드를 5개로 정리해 주세요.",
      ),
    },
    {
      image: aiResultPlaceholder,
      promptCards: createPromptCards(
        "keyword-2",
        "행사의 핵심 메시지를 중심으로 키워드를 구성한 단계예요.",
        "대학생 대상 행사 포스터에 사용할 키워드를 5개 제안해 주세요. 밝은 분위기를 유지하고 핵심 메시지도 드러나게 해 주세요.",
      ),
    },
  ],
  "step-2": [
    {
      image: aiResultPlaceholder,
      promptCards: createPromptCards(
        "concept-1",
        "정리한 키워드를 바탕으로 포스터 시안을 만든 단계예요.",
        "앞서 정리한 키워드를 활용해 대학생 행사 포스터 시안을 만들어 주세요.",
      ),
    },
    {
      image: aiResultPlaceholder,
      promptCards: createPromptCards(
        "concept-2",
        "밝고 경쾌한 분위기를 강조해 시안을 만든 단계예요.",
        "대학생 행사의 활기찬 분위기가 느껴지도록 밝은 색상과 역동적인 구성을 사용해 포스터 시안을 만들어 주세요.",
      ),
    },
  ],
  "step-3": [
    {
      image: aiResultPlaceholder,
      promptCards: createPromptCards(
        "layout-1",
        "포스터의 정보가 잘 읽히도록 요소를 배치한 단계예요.",
        "제목, 일시, 장소가 잘 보이도록 포스터 요소의 우선순위를 정해 배치해 주세요.",
      ),
    },
    {
      image: aiResultPlaceholder,
      promptCards: createPromptCards(
        "layout-2",
        "시선이 제목에서 행사 정보로 이어지도록 조정한 단계예요.",
        "제목을 가장 먼저 보이게 하고, 행사 정보와 장식 요소가 자연스럽게 이어지도록 포스터 레이아웃을 조정해 주세요.",
      ),
    },
  ],
  "step-4": [
    {
      image: aiResultPlaceholder,
      promptCards: createPromptCards(
        "typography-1",
        "포스터 분위기에 어울리도록 글꼴과 글자 크기를 보정한 단계예요.",
        "행사 제목은 굵고 눈에 띄게, 상세 정보는 읽기 쉽게 글꼴과 크기를 조정해 주세요.",
      ),
    },
    {
      image: aiResultPlaceholder,
      promptCards: createPromptCards(
        "typography-2",
        "제목과 상세 정보의 글자 대비를 조정한 단계예요.",
        "제목과 본문이 구분되도록 글자 굵기와 크기를 조정하고, 전체 포스터의 밝은 분위기를 유지해 주세요.",
      ),
    },
  ],
  "step-5": [
    {
      image: aiResultPlaceholder,
      promptCards: createPromptCards(
        "final-1",
        "전체 구성을 확인하고 포스터를 마무리한 단계예요.",
        "포스터의 문구와 요소 배치를 확인하고, 어색한 부분을 정리해 최종 결과물을 완성해 주세요.",
      ),
    },
    {
      image: aiResultPlaceholder,
      promptCards: createPromptCards(
        "final-2",
        "세부 요소를 정리해 최종 시안을 다듬은 단계예요.",
        "글자와 이미지의 간격, 색상 조화를 점검하고 대학생 행사에 어울리는 포스터로 마무리해 주세요.",
      ),
    },
  ],
};

// 이전 결과 확인 화면에서 저장한 단계 순서와 후보 선택을 복원한다.
export type SavedProcessReview = {
  steps?: ProcessPreviewStep[];
  stepOrder?: string[];
  selectedCandidateByStep?: Record<string, number>;
};

export function getMockProcessAnalysis(saved?: SavedProcessReview): ProcessRecordReviewState {
  const steps = saved?.steps ?? MOCK_PROCESS_PREVIEW_STEPS;
  const processSteps = steps
    .filter((step) => !step.isFinal)
    .map((step) => ({ ...step, tool: step.tool ? [step.tool] : [] }));
  const selectedResultsByStep: Record<string, ReviewCandidate> = {};
  for (const step of processSteps) {
    const candidates = MOCK_PROCESS_REVIEW_CANDIDATES[step.id];
    const index = saved?.selectedCandidateByStep?.[step.id] ?? 0;
    const candidate = candidates?.[index] ?? candidates?.[0];
    if (candidate) selectedResultsByStep[step.id] = candidate;
  }
  return {
    processSteps,
    selectedResultsByStep,
    stepOrder: saved?.stepOrder?.filter((id) => id !== "final"),
  };
}
