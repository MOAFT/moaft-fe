import aiResultPlaceholder from "../assets/records/ai-result-placeholder.png";

export type LibraryOutputType =
  | "이미지"
  | "영상"
  | "텍스트"
  | "링크"
  | "파일";

export type LibraryRecord = {
  id: string;
  title: string;
  description: string;
  date: string;
  authorId: string;
  outputType: LibraryOutputType;
  category: string;
  thumbnailSrc: string;
  statusLabel: string;
  tools: string[];
  tags: string[];
  bookmarkedAt: string;
  viewCount: number;
  bookmarkCount: number;
  popularityScore: number;
  unavailable?: boolean;
};

type RecordSeed = [
  title: string,
  outputType: LibraryOutputType,
  category: string,
  description: string,
];

const MY_RECORD_SEEDS: RecordSeed[] = [
  ["대학 축제 포스터 제작 과정", "이미지", "그래픽·포스터", "축제의 콘셉트와 홍보 이미지 제작"],
  ["브랜드 로고 시안 제작", "이미지", "UI·디자인", "브랜드 아이덴티티와 로고 디자인"],
  ["제품 소개 영상 제작", "영상", "광고 영상", "제품의 특징을 전달하는 홍보 콘텐츠"],
  ["서비스 기획서 작성", "텍스트", "기획·아이디어", "사용자 문제 정의와 서비스 아이디어 정리"],
  ["포트폴리오 웹사이트", "링크", "웹사이트", "개인 프로젝트를 소개하는 웹 페이지"],
  ["캐릭터 일러스트 제작", "이미지", "일러스트", "캐릭터 콘셉트와 시각적 표현"],
  ["발표 자료 디자인", "파일", "프레젠테이션", "프로젝트 발표용 슬라이드 구성"],
  ["숏폼 인트로 모션 제작", "영상", "모션그래픽", "짧은 영상의 도입부 애니메이션"],
  ["뉴스레터 콘텐츠 구성", "텍스트", "글쓰기", "독자를 위한 정보 전달 콘텐츠"],
  ["브랜드 가이드 문서", "파일", "문서", "브랜드 디자인 시스템 정리"],
];

const BOOKMARKED_RECORD_SEEDS: RecordSeed[] = [
  ["AI를 활용한 캐릭터 디자인", "이미지", "캐릭터", "생성형 AI 기반 캐릭터 콘셉트 제작"],
  ["브랜드 캠페인 포스터", "이미지", "그래픽·포스터", "캠페인 메시지를 담은 시각 디자인"],
  ["제품 홍보 애니메이션", "영상", "애니메이션", "제품 소개를 위한 애니메이션"],
  ["프롬프트 활용 가이드", "텍스트", "교육·학습", "효율적인 프롬프트 작성 방법"],
  ["모바일 서비스 디자인", "링크", "서비스", "모바일 사용자 경험 설계"],
  ["제품 이미지 보정 과정", "이미지", "사진·실사", "사진의 색상과 조명 보정"],
  ["마케팅 기획 자료", "파일", "문서", "마케팅 전략 및 실행 계획"],
  ["숏폼 콘텐츠 제작 과정", "영상", "숏폼·릴스", "SNS용 짧은 영상 제작"],
  ["업무 자동화 프롬프트", "텍스트", "업무·문서", "반복적인 업무를 자동화하는 방법"],
  ["UX 디자인 작업 파일", "파일", "디자인 원본", "사용자 경험 개선 디자인"],
];

const TOOLS_BY_OUTPUT_TYPE: Record<LibraryOutputType, string[]> = {
  이미지: ["Midjourney", "Photoshop"],
  영상: ["Runway", "Premiere Pro"],
  텍스트: ["ChatGPT", "Claude"],
  링크: ["Figma", "ChatGPT"],
  파일: ["ChatGPT", "Figma"],
};

function createMockRecords(
  seeds: RecordSeed[],
  isBookmarked: boolean,
): LibraryRecord[] {
  return seeds.map(([title, outputType, category, description], index) => ({
    id: `${isBookmarked ? "saved" : "mine"}-${index + 1}`,
    title,
    description,
    date: `2026.12.${String(18 - index).padStart(2, "0")}`,
    authorId: isBookmarked
      ? `creator_${String(index + 1).padStart(2, "0")}`
      : "moaft_user",
    outputType,
    category,
    thumbnailSrc: aiResultPlaceholder,
    statusLabel: "Progress",
    tools: TOOLS_BY_OUTPUT_TYPE[outputType],
    tags: [category, outputType],
    bookmarkedAt: isBookmarked
      ? `2026-12-19T${String((index * 7) % 24).padStart(2, "0")}:00:00`
      : "",
    viewCount: 120 + ((index * 173) % 830),
    bookmarkCount: 3 + ((index * 13) % 76),
    popularityScore: (index * 37 + 12) % 100,
    unavailable: isBookmarked && index === 3,
  }));
}

export const MOCK_MY_RECORDS = createMockRecords(MY_RECORD_SEEDS, false);

export const MOCK_BOOKMARKED_RECORDS = createMockRecords(
  BOOKMARKED_RECORD_SEEDS,
  true,
);