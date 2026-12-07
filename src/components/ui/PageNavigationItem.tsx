type PageNavigationItemProps = {
  pageNum: number; // 표시할 페이지 번호
  selected?: boolean; // 지금 보고 있는 페이지인지 여부
  onClick?: () => void; // 페이지 번호를 눌렀을 때 실행할 함수
};

// 페이지 이동 막대의 페이지 번호 한 칸 (32×32)
// - 선택: 연보라 배경 + 보라 글자(medium)
// - 기본: 회색 글자(regular). 마우스를 올리면 hover 배경
export default function PageNavigationItem({
  pageNum,
  selected = false,
  onClick,
}: PageNavigationItemProps) {
  return (
    <button
      type="button"
      aria-label={`${pageNum}페이지`}
      aria-current={selected ? "page" : undefined}
      onClick={onClick}
      className={`inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-moaft-s border-0 text-center focus-visible:outline-2 focus-visible:outline-border-primary-default ${
        selected
          ? "bg-fill-primary-assistive typo-eng-label-2-medium text-fg-primary-default"
          : "bg-transparent typo-eng-label-2-regular text-fg-neutral-description hover:bg-fill-state-hover"
      }`}
    >
      {pageNum}
    </button>
  );
}
