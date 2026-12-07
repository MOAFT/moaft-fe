type FilterChipProps = {
  label: string; // 칩에 표시할 필터 이름
  selected: boolean; // 현재 필터가 선택되었는지 나타냄
  size?: "L" | "S"; // L: 높이 40px, S: 높이 32px
  onClick?: () => void; // 칩을 클릭했을 때 실행할 함수
};

// 크기별 모양
// - L: 선택하면 진한 배경 + 흰 글자
// - S: 선택하면 연한 배경 + 보라 글자. 선택하지 않은 칩은 마우스를 올리면 보라 글자로 바뀜
const SIZE_CLASSES = {
  L: {
    base: "h-10 px-moaft-padding-l typo-ko-label-1-medium",
    selected: "bg-gray-700 text-fg-neutral-inverse", // Figma fill/tertiary/default(#38373F). 코드 토큰은 gray-800이라 색을 직접 지정
    unselected: "bg-fill-tertiary-inverse text-fg-neutral-description",
  },
  S: {
    base: "h-8 px-moaft-padding-m",
    selected: "bg-fill-tertiary-assistive typo-ko-label-2-semibold text-fg-primary-default",
    unselected:
      "bg-transparent typo-ko-label-2-medium text-fg-neutral-description hover:typo-ko-label-2-semibold hover:text-fg-primary-default",
  },
} as const;

export default function FilterChip({
  label,
  selected,
  size = "L",
  onClick,
}: FilterChipProps) {
  const sizeClasses = SIZE_CLASSES[size];

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`inline-flex w-fit items-center justify-center whitespace-nowrap rounded-moaft-full border-0 py-moaft-padding-s hover:shadow-[inset_0_0_0_9999px_var(--color-fill-state-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-500 ${sizeClasses.base} ${selected ? sizeClasses.selected : sizeClasses.unselected}`}
    >
      {label}
    </button>
  );
}
