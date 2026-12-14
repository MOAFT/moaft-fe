import type { ReactNode } from "react";

import iconCheckRound from "../../assets/icons/IconCheckRoundInverse.svg";

type ToastProps = {
  message: string; // 알림 문구
  leadingIcon?: ReactNode | false; // 문구 앞 아이콘. 기본은 체크 아이콘, false면 숨김
  className?: string; // 외부에서 전달할 추가 스타일 (위치 지정 등)
};

// 복사 완료처럼 짧게 결과만 알리고 사라지는 알림
// 화면 위치와 사라지는 시간은 쓰는 곳에서 정함
export default function Toast({
  message,
  leadingIcon,
  className = "",
}: ToastProps) {
  const icon =
    leadingIcon === undefined ? (
      <img src={iconCheckRound} alt="" className="size-6 shrink-0" />
    ) : (
      leadingIcon
    );

  return (
    <div
      role="status"
      className={`flex h-12 w-fit items-center gap-moaft-gap-s overflow-clip rounded-moaft-l bg-fill-layer-overlay p-moaft-padding-m ${className}`}
    >
      {icon}
      <p className="whitespace-nowrap typo-ko-body-medium text-fg-neutral-inverse">
        {message}
      </p>
    </div>
  );
}
