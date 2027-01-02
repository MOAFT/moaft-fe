import { MOCK_PROCESS_RECORD } from "./processRecord";

import {
  MOCK_VARIATION_RECORD,
  MOCK_VARIATION_ANALYSIS,
} from "./variationRecord";

import aiResultPlaceholder from "../assets/records/ai-result-placeholder.png";

import type { LandingProcessDetailRecord } from "../components/landing/LandingProcessRecordDetail";
import type { LandingVariationDetailRecord } from "../components/landing/LandingVariationRecordDetail";

export const DISCOVER_FILTERS = [
  "전체",
  "이미지",
  "영상",
  "글",
  "프로젝트",
] as const;

export type DiscoverFilter =
  (typeof DISCOVER_FILTERS)[number];

type Category = Exclude<DiscoverFilter, "전체">;

type ProcessDetailData = Omit<
  LandingProcessDetailRecord,
  "title" | "authorId" | "date"
>;

type VariationDetailData = Omit<
  LandingVariationDetailRecord,
  "title" | "authorId" | "date"
>;

type DiscoverDetail =
  | {
      kind: "process";
      data: ProcessDetailData;
    }
  | {
      kind: "variation";
      data: VariationDetailData;
    }
  | {
      kind: "unavailable";
    };

export type DiscoverRecord = {
  id: string;
  title: string;
  authorId: string;
  date: string;
  category: Category;
  thumbnailSrc?: string;
  detail: DiscoverDetail;
};

/**
 * 화면 검증용 제작 과정 샘플 데이터 구성
 * 실제 API 연동 시 샘플 데이터는 제거합니다.
 */
function createProcessSample(
  type: string,
  category: string,
  stepTitle: string,
  tool: string,
  prompt: string
): DiscoverDetail {
  return {
    kind: "process",
    data: {
      type,
      category,
      hashtags: [category],
      allowCopy: true,
      steps: [
        {
          id: "step-1",
          title: stepTitle,
          tool: [tool],
          image: aiResultPlaceholder,
          promptCards: [
            {
              id: "prompt-1",
              type: "prompt",
              description: stepTitle,
              prompt,
            },
          ],
        },
        {
          id: "final",
          title: "최종 결과물",
          tool: [],
          image: aiResultPlaceholder,
          isFinal: true,
        },
      ],
    },
  };
}

export const MOCK_DISCOVER_RECORDS: DiscoverRecord[] = [
  {
    id: "1",
    title: MOCK_PROCESS_RECORD.title,
    authorId: "moaft_kim",
    date: "2026.11.24",
    category: "이미지",
    detail: {
      kind: "process",
      data: MOCK_PROCESS_RECORD,
    },
  },
  {
    id: "2",
    title: "30초 제품 소개 영상 편집",
    authorId: "dayoung",
    date: "2026.11.24",
    category: "영상",
    detail: createProcessSample(
      "영상",
      "제품 소개",
      "영상 구성 정리",
      "ChatGPT",
      "제품의 주요 특징을 소개하는 30초 분량의 영상 구성을 작성해 주세요."
    ),
  },
  {
    id: "3",
    title: "뉴스레터 카피 다듬기",
    authorId: "hello_ji",
    date: "2026.11.23",
    category: "글",
    detail: createProcessSample(
      "텍스트",
      "뉴스레터",
      "카피 초안 수정",
      "Claude",
      "뉴스레터의 핵심 메시지를 유지하면서 문장을 간결하게 다듬어 주세요."
    ),
  },
  {
    id: "4",
    title: "모바일 앱 온보딩 플로우",
    authorId: "uxmin",
    date: "2026.11.23",
    category: "프로젝트",
    detail: createProcessSample(
      "프로젝트",
      "UX 디자인",
      "온보딩 단계 구성",
      "ChatGPT",
      "처음 서비스를 이용하는 사용자를 위한 온보딩 흐름을 구성해 주세요."
    ),
  },
  {
    id: "5",
    title: "대학 축제 포스터 시안 비교",
    authorId: "sora_d",
    date: "2026.11.22",
    category: "이미지",
    detail: {
      kind: "variation",
      data: {
        ...MOCK_VARIATION_RECORD,
        category: "포스터",
        hashtags: ["축제", "포스터", "디자인"],
        variations: MOCK_VARIATION_ANALYSIS,
      },
    },
  },
  {
    id: "6",
    title: "인터뷰 요약 자동화",
    authorId: "notes_lab",
    date: "2026.11.22",
    category: "글",
    detail: createProcessSample(
      "텍스트",
      "인터뷰",
      "핵심 내용 요약",
      "ChatGPT",
      "인터뷰의 주요 내용을 주제별로 분류하고 핵심 문장을 정리해 주세요."
    ),
  },
  {
    id: "7",
    title: "숏폼 인트로 모션",
    authorId: "motion_h",
    date: "2026.11.21",
    category: "영상",
    detail: createProcessSample(
      "영상",
      "모션 그래픽",
      "인트로 콘셉트 구성",
      "ChatGPT",
      "숏폼 영상 도입부에 사용할 짧은 모션 그래픽 아이디어를 정리해 주세요."
    ),
  },
  {
    id: "8",
    title: "랜딩페이지 와이어프레임",
    authorId: "pagemaker",
    date: "2026.11.21",
    category: "프로젝트",
    detail: createProcessSample(
      "프로젝트",
      "웹 디자인",
      "페이지 구조 설계",
      "Figma",
      "서비스 소개와 주요 기능을 중심으로 랜딩페이지의 정보 구조를 구성해 주세요."
    ),
  },
  {
    id: "9",
    title: "제품 상세 이미지 보정",
    authorId: "jin_photo",
    date: "2026.11.20",
    category: "이미지",
    detail: createProcessSample(
      "이미지",
      "제품 사진",
      "색감 및 배경 보정",
      "Photoshop",
      "제품의 형태와 색을 유지하면서 배경과 조명을 자연스럽게 정리해 주세요."
    ),
  },
  {
    id: "10",
    title: "발표 스크립트 초안 작성",
    authorId: "talk_min",
    date: "2026.11.20",
    category: "글",
    detail: createProcessSample(
      "텍스트",
      "발표",
      "스크립트 구성",
      "Claude",
      "도입, 본론, 마무리 순서로 발표 스크립트 초안을 작성해 주세요."
    ),
  },
  {
    id: "11",
    title: "캐릭터 일러스트 시리즈",
    authorId: "dooly_art",
    date: "2026.11.19",
    category: "이미지",
    detail: createProcessSample(
      "이미지",
      "일러스트",
      "캐릭터 콘셉트 제작",
      "Midjourney",
      "통일된 색감과 형태를 유지하는 캐릭터 일러스트 콘셉트를 만들어 주세요."
    ),
  },
  {
    id: "12",
    title: "서비스 소개 영상 구성",
    authorId: "clipper",
    date: "2026.11.19",
    category: "영상",
    detail: {
      kind: "unavailable",
    },
  },
];