
import type { ReactNode } from "react";

type LNBProps = {
  children: ReactNode;
  className?: string;
};

export default function LNB({
  children,
  className = "",
}: LNBProps) {
  return (
    <div
      className={`flex w-fit items-center gap-moaft-gap-s ${className}`}
    >
      {children}
    </div>
  );
}
