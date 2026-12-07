import IconButton from "./IconButton";
import PageNavigationItem from "./PageNavigationItem";
import iconBack from "../../assets/icons/IconBackSmall.svg";
import iconBackDisabled from "../../assets/icons/IconBackSmallDisabled.svg";
import iconForward from "../../assets/icons/IconForward.svg";
import iconForwardDisabled from "../../assets/icons/IconForwardDisabled.svg";

type PageNavigationProps = {
  currentPage: number; // 지금 보고 있는 페이지 (1부터 시작)
  totalPages: number; // 전체 페이지 수
  onPageChange: (page: number) => void; // 페이지를 바꿀 때 실행할 함수
  maxVisiblePages?: number; // 한 번에 보여줄 페이지 번호 개수. 기본값은 9
  className?: string; // 외부에서 전달할 추가 스타일
};

// 목록 아래에 두는 페이지 이동 막대: [<] 1 2 3 … [>]
// 첫 페이지에서는 이전 버튼, 마지막 페이지에서는 다음 버튼을 비활성화
export default function PageNavigation({
  currentPage,
  totalPages,
  onPageChange,
  maxVisiblePages = 9,
  className = "",
}: PageNavigationProps) {
  if (totalPages < 1) return null;

  // 현재 페이지가 가운데쯤 오도록 보여줄 번호 범위를 정함
  const visibleCount = Math.min(maxVisiblePages, totalPages);
  const start = Math.min(
    Math.max(1, currentPage - Math.floor(visibleCount / 2)),
    totalPages - visibleCount + 1,
  );
  const pages = Array.from({ length: visibleCount }, (_, i) => start + i);

  const isFirst = currentPage <= 1;
  const isLast = currentPage >= totalPages;

  return (
    <nav
      aria-label="페이지 이동"
      className={`flex items-center gap-moaft-gap-xs ${className}`}
    >
      <IconButton
        icon={<img src={isFirst ? iconBackDisabled : iconBack} alt="" />}
        size="S"
        ariaLabel="이전 페이지"
        disabled={isFirst}
        onClick={() => onPageChange(currentPage - 1)}
      />

      {pages.map((page) => (
        <PageNavigationItem
          key={page}
          pageNum={page}
          selected={page === currentPage}
          onClick={() => onPageChange(page)}
        />
      ))}

      <IconButton
        icon={<img src={isLast ? iconForwardDisabled : iconForward} alt="" />}
        size="S"
        ariaLabel="다음 페이지"
        disabled={isLast}
        onClick={() => onPageChange(currentPage + 1)}
      />
    </nav>
  );
}
