import type { ReactNode } from "react";

type IconButtonProps = {
  icon: ReactNode;
  variant?: "default" | "fill";
  ariaLabel: string;
  onClick?: () => void;
  disabled?: boolean;
  size?: "L" | "S";
};

export default function IconButton({
  icon,
  variant = "default",
  ariaLabel,
  onClick,
  disabled = false,
  size = "L",
}: IconButtonProps) {
  const iconSizeClass =
    size === "S"
      ? "[&_svg]:h-5 [&_svg]:w-5 [&_img]:h-5 [&_img]:w-5"
      : "[&_svg]:h-6 [&_svg]:w-6 [&_img]:h-6 [&_img]:w-6";

  // 레이아웃 점유 크기와 실제 터치 영역 분리
  const buttonSizeClass =
    variant === "fill"
      ? size === "S"
        ? "size-8 before:inset-[-6px]"
        : "size-11 before:inset-0"
      : size === "S"
        ? "size-5 before:inset-[-12px]"
        : "size-6 before:inset-[-10px]";

  const variantClass =
    variant === "fill"
      ? "bg-gray-700 enabled:hover:shadow-[inset_0_0_0_9999px_var(--color-fill-state-hover)]"
      : "bg-transparent enabled:hover:bg-fill-state-hover enabled:hover:rounded-moaft-s";

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onClick={onClick}
      disabled={disabled}
      className={`
        relative inline-flex shrink-0
        items-center justify-center
        rounded-moaft-full border-0 p-0
        text-common-black
        cursor-pointer disabled:cursor-not-allowed
        before:absolute before:content-['']
        focus-visible:outline-2
        focus-visible:outline-border-primary-default
        ${buttonSizeClass}
        ${variantClass}
      `}
    >
      <span
        className={`
          inline-flex items-center justify-center
          ${iconSizeClass}
          ${
            variant === "fill"
              ? "[&_img]:brightness-0 [&_img]:invert [&_svg]:brightness-0 [&_svg]:invert"
              : ""
          }
        `}
      >
        {icon}
      </span>
    </button>
  );
}