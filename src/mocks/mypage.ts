// [API 연결] 로그인한 사용자의 프로필 정보로 교체합니다.
export const MOCK_MYPAGE_PROFILE = {
  nickname: "가나다라마바사아자차",
  handle: "moaft_wave",
  isPublic: false,
  bio: "주로 그래픽, 영상 작업에 쓰인 걸 기록합니다. 클로드랑 힉스필드 쓰고 있어요. 편하게 복제해서 사용해 주세요",
  tags: ["일러스트", "포스터", "클로드"],
  links: [
    { label: "Github", href: "https://github.com" },
    { label: "Portfolio", href: "https://example.com" },
  ],
  // 아이디·닉네임 외 정보를 한 번도 저장한 적 없으면 false → 프로필 완성하기 카드 표시
  profileFilled: true,
};

// [API 연결] 로그인한 사용자의 계정 정보로 교체합니다.
export const MOCK_SETTINGS = {
  loginMethod: "Google",
  email: "moaft.wave@gmail.com",
  joinDate: "2026.11.20",
  handle: MOCK_MYPAGE_PROFILE.handle,
};

// [API 연결] 내 기록 목록 API로 교체합니다.
export const MOCK_MYPAGE_RECORDS = [
  { id: "1", title: "공개 작업 타이틀", date: "2026.11.20", isPublic: true },
  { id: "2", title: "공개 작업 타이틀 2", date: "2026.11.18", isPublic: true },
  { id: "3", title: "비공개 작업 타이틀", date: "2026.11.15", isPublic: false },
  { id: "4", title: "공개 작업 타이틀 3", date: "2026.11.10", isPublic: true },
  { id: "5", title: "비공개 작업 타이틀 2", date: "2026.11.05", isPublic: false },
  { id: "6", title: "공개 작업 타이틀 4", date: "2026.11.01", isPublic: true },
];
