import type { ReactNode } from "react";

type TextButtonProps = {
  label: string; // 버튼에 표시할 문구
  trailingIcon?: ReactNode; // 문구 오른쪽에 표시할 선택 아이콘. disabled일 때는 비활성 색 아이콘을 넘겨 주세요
  color?: "neutral" | "primary"; // 글자 색. neutral(회색, 기본값) / primary(보라, 헤더의 임시저장 등)
  noUnderline?: boolean; // true이면 hover 시 밑줄 애니메이션을 표시하지 않음
  disabled?: boolean; // true이면 버튼을 조작할 수 없음
  onClick?: () => void; // 버튼을 클릭했을 때 실행할 함수
};

// 글자만 있는 버튼
// - default: 밑줄 없음
// - hover: 문구 아래에만 밑줄이 왼쪽에서 오른쪽으로 그려짐 (아이콘 제외)
// - disabled: 연한 글자, 밑줄 없음
export default function TextButton({
  label,
  trailingIcon,
  color = "neutral",
  noUnderline = false,
  disabled = false,
  onClick,
}: TextButtonProps) {
  const colorClass =
    color === "primary"
      ? "text-fg-primary-default disabled:text-fg-primary-weak"
      : "text-fg-neutral-description disabled:text-fg-neutral-weak";

  return (
    <button
      className={`group inline-flex min-h-[44px] min-w-[44px] w-fit cursor-pointer items-center justify-center gap-0 whitespace-nowrap border-0 bg-transparent p-0 typo-ko-label-2-medium disabled:cursor-not-allowed ${colorClass}`}
      type="button"
      disabled={disabled}
      onClick={onClick}
    >
      {/* 밑줄: 글자 줄 높이(20px) 맨 아래에 1px 선. hover하면 왼쪽에서 오른쪽으로 그려짐 */}
      <span className={`inline-block bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-[position:0_100%] bg-no-repeat transition-[background-size] duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-ease-out)] motion-reduce:transition-none ${!noUnderline && "group-enabled:group-hover:bg-[length:100%_1px]"}`}>
        {label}
      </span>

      {trailingIcon && (
        <span
          className="[&_svg]:h-5 [&_svg]:w-5 [&_img]:h-5 [&_img]:w-5 text-common-black"
          aria-hidden="true"
        >
          {trailingIcon}
        </span>
      )}
    </button>
  );
}
