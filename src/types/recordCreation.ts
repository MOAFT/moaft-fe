export type AiMaterial = {
  id: string;
  type: "link" | "image" | "text";
  value: string;
  file?: File;
};

export type RecordInfo = {
  method?: "ai" | "manual" | null;
  workSummary?: string;
  aiMaterials?: AiMaterial[];
  finalResultFile?: File;
  finalResultText?: string;
  finalResultUrl?: string;
  title?: string;
  type?: string;
  category?: string;
  hashtags?: string[];
};

export type ProcessStep = {
  id: string;
  title: string;
  tool: string[];
};

export type PromptCardData = {
  id: string;
  type: "prompt" | "description-only";
  description: string;
  prompt?: string;
};

export type ReviewCandidate = {
  image: string;
  promptCards: PromptCardData[];
};

export type ProcessRecordReviewState = {
  recordInfo?: RecordInfo;
  processSteps?: ProcessStep[];
  selectedResultsByStep?: Record<string, ReviewCandidate>;
  stepOrder?: string[];
};

// 생성 모음 기록의 결과물(베리에이션) 하나
export type VariationItem = {
  id: string;
  title: string; // 베리에이션 이름
  tools: string[]; // 사용한 도구
  imageSrc: string; // 결과물 이미지 주소
  prompt: string; // 사용한 프롬프트
};
