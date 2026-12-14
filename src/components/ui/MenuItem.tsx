
import type { ReactNode } from "react";
import iconForward from "../../assets/icons/icon-forward.svg";

type MenuItemProps = {
  label: string; // 메뉴에 표시할 문구
  leadingIcon: ReactNode; // 왼쪽 아이콘
  showArrow?: boolean; // 오른쪽 화살표 표시 여부
  state?: "default" | "hover" | "pressed";
  onClick?: () => void;
  className?: string;
};

export default function MenuItem({
  label,
  leadingIcon,
  showArrow = true,
  state = "default",
  onClick,
  className = "",
}: MenuItemProps) {
  const stateClasses = {
    default: "bg-transparent",
    hover: "bg-fill-state-hover",
    pressed: "bg-fill-state-pressed",
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        flex h-10 w-full min-w-0
        items-center justify-between
        rounded-moaft-s
        px-moaft-padding-xs py-moaft-padding-s
        text-fg-neutral-title
        hover:bg-fill-state-hover
        active:bg-fill-state-pressed
        focus-visible:outline-2
        focus-visible:outline-offset-2
        focus-visible:outline-border-primary-default
        ${stateClasses[state]}
        ${className}
      `}
    >
      <span className="flex min-w-0 items-center gap-moaft-gap-s">
        <span
          aria-hidden="true"
          className="flex size-5 shrink-0 items-center justify-center [&_img]:size-5 [&_svg]:size-5"
        >
          {leadingIcon}
        </span>

        <span className="truncate font-ko-body text-moaft-14 font-moaft-medium leading-moaft-20 tracking-moaft-reading">
          {label}
        </span>
      </span>

      {showArrow && (
        <img
          src={iconForward}
          alt=""
          aria-hidden="true"
          className="size-5 shrink-0"
        />
      )}
    </button>
  );
}
