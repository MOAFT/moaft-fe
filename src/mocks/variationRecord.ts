import type { VariationItem } from "../types/recordCreation";

import aiResultPlaceholder from "../assets/records/ai-result-placeholder.png";

// [API 연결] 생성 모음 기록 데이터가 연결되기 전까지 화면 확인용으로 쓰는 예시 데이터
export const MOCK_VARIATION_RECORD = {
  title: "작업 제목",
  type: "이미지",
  category: "일러스트",
  hashtags: ["브랜드매거진", "브랜드", "브랜딩"],
  authorId: "유저 아이디",
  isPublic: true,
  bookmarkCount: 23,
  variations: [
    {
      id: "v-1",
      title: "베리에이션 이름 01",
      tools: ["ChatGPT"],
      imageSrc: aiResultPlaceholder,
      prompt:
        "본 컴포넌트는 TextBox입니다. 인풋을 받는 용도가 아니며 장문의 텍스트를 묶기 위한 영역 용도로 사용됩니다. 너비는 width 100%(데스크탑) 접힌상태일때고, 펼치면 모든 프롬프트를 담아낼 수 있습니다.",
    },
    {
      id: "v-2",
      title: "베리에이션 이름 02",
      tools: ["Midjourney"],
      imageSrc: aiResultPlaceholder,
      prompt: "두 번째 베리에이션의 프롬프트 내용입니다.",
    },
    {
      id: "v-3",
      title: "베리에이션 이름 03",
      tools: ["DALL·E"],
      imageSrc: aiResultPlaceholder,
      prompt: "세 번째 베리에이션의 프롬프트 내용입니다.",
    },
  ] satisfies VariationItem[],
};
