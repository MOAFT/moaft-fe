// [API 연결] creatorId로 조회한 크리에이터 프로필로 교체합니다.
export const MOCK_CREATOR_PROFILE = {
  id: "moaft_wave",
  nickname: "가나다라마바사아자차",
  handle: "moaft_wave",
  isPublic: true,
  bio: "주로 그래픽, 영상 작업에 쓰인 걸 기록합니다. 클로드랑 힉스필드 쓰고 있어요. 편하게 복제해서 사용해 주세요",
  tags: ["일러스트", "포스터", "클로드"],
  links: [
    { label: "Github", href: "https://github.com" },
    { label: "Portfolio", href: "https://example.com" },
    { label: "Blog", href: "https://blog.example.com" },
  ],
};

// [API 연결] 해당 크리에이터의 공개 기록 목록 API로 교체합니다.
export const MOCK_CREATOR_RECORDS = [
  { id: "1", title: "작업 타이틀", date: "2026.11.20" },
  { id: "2", title: "작업 타이틀", date: "2026.11.20" },
  { id: "3", title: "작업 타이틀", date: "2026.11.20" },
  { id: "4", title: "작업 타이틀", date: "2026.11.20" },
  { id: "5", title: "작업 타이틀", date: "2026.11.20" },
];
