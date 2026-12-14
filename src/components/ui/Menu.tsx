
import type { ReactNode } from "react";

type MenuProps = {
  children: ReactNode; // 메뉴 내부에 표시할 항목
  className?: string;
};

export default function Menu({
  children,
  className = "",
}: MenuProps) {
  return (
    <div
      className={`
        flex w-fit max-w-full flex-col items-stretch
        rounded-moaft-m
        bg-fill-tertiary-inverse
        p-moaft-padding-s
        ring-1 ring-inset ring-border-neutral-weak
        shadow-[0_2px_30px_var(--color-gray-alpha-100)]
        ${className}
      `}
    >
      {children}
    </div>
  );
}
