
import type { ReactNode } from "react";

type SelectMenuProps = {
  children?: ReactNode;
  state?: "default" | "empty";
  emptyText?: string;
  className?: string;
};

export default function SelectMenu({
  children,
  state = "default",
  emptyText = "검색 결과가 없어요",
  className = "",
}: SelectMenuProps) {
  return (
    <div
      data-lenis-prevent
      className={`
        flex w-[320px] min-w-[180px] max-w-full max-h-[256px]
        flex-col items-stretch overflow-y-auto
        rounded-moaft-m
        border border-border-neutral-weak
        bg-fill-tertiary-inverse
        p-moaft-padding-s
        shadow-[0_2px_30px_var(--color-gray-alpha-100)]
        ${className}
      `}
    >
      {state === "empty" ? (
        <div className="p-moaft-padding-m typo-ko-label-2-regular text-fg-neutral-caption">
          {emptyText}
        </div>
      ) : (
        children
      )}
    </div>
  );
}
