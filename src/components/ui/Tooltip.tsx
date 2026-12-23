import { useId } from "react";
import type { ReactNode } from "react";

type TooltipProps = {
  label: string; // 말풍선에 보여줄 문구
  children: ReactNode; // 말풍선을 붙일 대상 (버튼 등)
  placement?: "top" | "bottom"; // 말풍선 위치. 기본값은 top
  className?: string; // 감싸는 요소에 줄 추가 스타일
};

// 대상에 마우스를 올리거나 키보드로 포커스하면 짧은 설명을 보여주는 말풍선
export default function Tooltip({
  label,
  children,
  placement = "top",
  className = "",
}: TooltipProps) {
  const tooltipId = useId();
  const placementClass =
    placement === "top" ? "bottom-full mb-moaft-gap-xs" : "top-full mt-moaft-gap-xs";

  return (
    <span
      className={`group relative inline-flex ${className}`}
    >
      {children}
      <span
        id={tooltipId}
        role="tooltip"
        className={`pointer-events-none invisible absolute left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-moaft-m bg-fill-layer-overlay px-moaft-padding-m py-moaft-padding-s typo-ko-label-2-semibold text-fg-neutral-inverse opacity-0 transition-opacity duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-standard)] motion-reduce:transition-none group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100 ${placementClass}`}
      >
        {label}
      </span>
    </span>
  );
}
