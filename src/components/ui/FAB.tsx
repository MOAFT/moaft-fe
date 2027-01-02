import type { ReactNode } from "react";

import iconNote from "../../assets/icons/IconNote.svg";

type FABProps = {
  label: string;
  icon?: ReactNode;
  collapsed?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
};

export default function FAB({
  label,
  icon,
  collapsed = false,
  disabled = false,
  onClick,
  className = "",
}: FABProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`
        inline-flex h-12 shrink-0 items-center justify-center
        gap-moaft-gap-xs px-moaft-padding-m
        rounded-moaft-l
        bg-fill-tertiary-inverse text-fg-neutral-title
        shadow-[0_2px_30px_var(--color-gray-alpha-100)]
        transition-colors
        duration-[var(--motion-duration-fast)]
        ease-[var(--motion-easing-standard)]
        motion-reduce:transition-none
        cursor-pointer
        enabled:hover:bg-fill-tertiary-assistive
        enabled:active:bg-gray-200
        disabled:cursor-not-allowed disabled:opacity-50
        focus-visible:outline-2
        focus-visible:outline-border-primary-default
        ${collapsed ? "w-12" : "w-fit"}
        ${className}
      `}
    >
      {!collapsed && (
        <span className="whitespace-nowrap typo-ko-label-1-medium leading-[22px]">
          {label}
        </span>
      )}

      <span
        aria-hidden="true"
        className="inline-flex size-6 shrink-0 items-center justify-center [&_img]:size-6 [&_svg]:size-6"
      >
        {icon ?? <img src={iconNote} alt="" />}
      </span>
    </button>
  );
}