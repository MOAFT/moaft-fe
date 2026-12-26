import aiResultPlaceholder from "../assets/records/ai-result-placeholder.png";
import type { ExploreOutputType } from "../components/explore/ExploreFilterBar";

export type ExploreRecord = {
  id: string;
  title: string;
  description: string;
  authorId: string;
  date: string;
  outputType: ExploreOutputType;
  category: string;
  thumbnailSrc: string;
  statusLabel: "Progress" | "Change";
  tools: string[];
  tags: string[];
  bookmarkCount: number;
  popularityScore: number;
};

export type PopularCreator = {
  id: string;
  nickname: string;
  handle: string;
  bookmarkCount: number;
  avatarSrc?: string;
};

type RecordSeed = [
  title: string,
  authorId: string,
  outputType: ExploreOutputType,
  category: string,
  description: string,
];

const RECORD_SEEDS: RecordSeed[] = [
  [
    "행사 포스터 키비주얼",
    "haneul",
    "이미지",
    "그래픽·포스터",
    "행사 포스터의 핵심 이미지 제작 과정",
  ],
  [
    "랜딩 히어로 카피 톤 비교 실험",
    "copy.lab",
    "텍스트",
    "마케팅·카피",
    "랜딩페이지에 사용할 여러 문구 비교",
  ],
  [
    "브랜드 영상 스토리보드",
    "studio_ro",
    "영상",
    "광고 영상",
    "브랜드 홍보 영상의 스토리보드 구성",
  ],
  [
    "앱 소개 슬라이드 12장 구성",
    "bomi.kim",
    "파일",
    "프레젠테이션",
    "서비스 소개용 발표 자료 구성",
  ],
  [
    "온보딩 일러스트 시안",
    "doyun",
    "이미지",
    "일러스트",
    "온보딩 화면에 들어갈 일러스트 제작",
  ],
  [
    "아주 긴 제목이 들어갈 때 한 줄 말줄임 처리를 확인하는 기록",
    "minsu_p",
    "이미지",
    "UI·디자인",
    "기록 카드의 긴 제목 표시 테스트",
  ],
  [
    "신규 서비스 네이밍 아이디어",
    "haneul",
    "텍스트",
    "기획·아이디어",
    "신규 서비스 이름 및 콘셉트 기획",
  ],
  [
    "릴스용 카페 브이로그 오프닝",
    "minsu_p",
    "영상",
    "숏폼·릴스",
    "카페 브이로그의 도입부 제작 실험",
  ],
  [
    "포트폴리오 사이트 초안",
    "moaft",
    "링크",
    "웹사이트",
    "개인 포트폴리오 웹사이트 제작",
  ],
  [
    "제품 3D 렌더링 시안",
    "studio_ro",
    "이미지",
    "3D 이미지",
    "제품의 3D 모델링과 조명 실험",
  ],
  [
    "제품 사진 보정 과정",
    "bomi.kim",
    "이미지",
    "사진·실사",
    "제품 사진의 색상과 조명 보정",
  ],
  [
    "캐릭터 디자인 비교",
    "haneul",
    "이미지",
    "캐릭터",
    "캐릭터 콘셉트별 이미지 비교",
  ],
  [
    "숏폼 인트로 전환 효과 실험",
    "studio_ro",
    "영상",
    "모션그래픽",
    "인트로의 다양한 전환 효과 비교",
  ],
  [
    "React 프로젝트 개발 가이드",
    "moaft",
    "텍스트",
    "개발·코딩",
    "프론트엔드 프로젝트 개발 가이드 정리",
  ],
  [
    "신규 서비스 프로토타입",
    "doyun",
    "링크",
    "서비스",
    "서비스 프로토타입 제작 및 테스트",
  ],
  [
    "브랜드 디자인 원본",
    "bomi.kim",
    "파일",
    "디자인 원본",
    "브랜드 디자인 시스템 및 원본 파일 정리",
  ],
];

const TOOLS_BY_OUTPUT_TYPE: Record<ExploreOutputType, string[]> = {
  이미지: ["Midjourney", "Photoshop"],
  영상: ["Runway", "Premiere Pro"],
  텍스트: ["ChatGPT", "Claude"],
  링크: ["Figma", "ChatGPT"],
  파일: ["Figma", "Claude"],
};

// [API 연결] 공개 기록 목록 조회 API로 교체
export const MOCK_EXPLORE_RECORDS: ExploreRecord[] =
  RECORD_SEEDS.map(
    ([title, authorId, outputType, category, description], index) => ({
      id: `explore-${index + 1}`,
      title,
      description,
      authorId,
      date: `2026.11.${String(28 - index).padStart(2, "0")}`,
      outputType,
      category,
      thumbnailSrc: aiResultPlaceholder,
      statusLabel: index % 2 === 0 ? "Progress" : "Change",
      tools: TOOLS_BY_OUTPUT_TYPE[outputType],
      tags: [category, "AI", outputType],
      bookmarkCount: 40 + ((index * 37) % 210),
      popularityScore: 30 + ((index * 53) % 150),
    }),
  );

// [API 연결] 인기 크리에이터 조회 API로 교체
export const MOCK_POPULAR_CREATORS: PopularCreator[] = [
  {
    id: "haneul",
    nickname: "하늘",
    handle: "haneul",
    bookmarkCount: 2481,
  },
  {
    id: "bomi.kim",
    nickname: "보미",
    handle: "bomi.kim",
    bookmarkCount: 1932,
  },
  {
    id: "studio_ro",
    nickname: "스튜디오로",
    handle: "studio_ro",
    bookmarkCount: 1407,
  },
  {
    id: "moaft",
    nickname: "moaft",
    handle: "moaft",
    bookmarkCount: 986,
  },
  {
    id: "copy.lab",
    nickname: "카피랩",
    handle: "copy.lab",
    bookmarkCount: 751,
  },
];