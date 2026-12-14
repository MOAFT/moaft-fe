import type { ReactNode } from "react";

import ActionButton from "./ActionButton";
import Divider from "./Divider";
import IconButton from "./IconButton";
import iconCheckRound from "../../assets/icons/IconCheckRoundPrimary.svg";
import iconClose from "../../assets/icons/IconCloseInverse.svg";

type SnackBarProps = {
  message: string; // 알림 문구
  leadingIcon?: ReactNode | false; // 문구 앞 아이콘. 기본은 체크 아이콘, false면 숨김
  actionLabel?: string; // 오른쪽 버튼 문구. 없으면 버튼을 숨김
  onAction?: () => void; // 오른쪽 버튼을 눌렀을 때 실행할 함수
  onClose?: () => void; // 닫기 버튼을 눌렀을 때 실행할 함수. 없으면 구분선과 닫기 버튼을 숨김
  className?: string; // 외부에서 전달할 추가 스타일 (위치 지정 등)
};

// 작업 결과를 알리고 바로 이어서 할 동작(되돌리기 등)을 함께 주는 알림 막대
// 화면 위치는 쓰는 곳에서 className으로 지정
export default function SnackBar({
  message,
  leadingIcon,
  actionLabel,
  onAction,
  onClose,
  className = "",
}: SnackBarProps) {
  const icon =
    leadingIcon === undefined ? (
      <img src={iconCheckRound} alt="" className="size-6 shrink-0" />
    ) : (
      leadingIcon
    );

  return (
    <div
      role="status"
      // Figma fill/tertiary/default(#38373F). 코드 토큰은 gray-800이라 색을 직접 지정
      className={`flex h-[52px] w-fit items-center gap-moaft-gap-s overflow-clip rounded-moaft-l bg-gray-700 py-moaft-padding-xs pl-moaft-padding-l pr-moaft-padding-m ${className}`}
    >
      {icon}
      <p className="whitespace-nowrap typo-ko-body-medium text-fg-neutral-inverse">
        {message}
      </p>
      {actionLabel && (
        // Figma 스낵바 안의 버튼은 radius M(8px)
        <span className="flex shrink-0 [&>button]:rounded-moaft-m">
          <ActionButton
            label={actionLabel}
            variant="tertiary"
            size="S"
            onClick={onAction}
          />
        </span>
      )}
      {onClose && (
        <>
          <Divider vertical className="!h-[52px] !bg-border-neutral-inverse" />
          <IconButton
            icon={<img src={iconClose} alt="" />}
            ariaLabel="알림 닫기"
            onClick={onClose}
          />
        </>
      )}
    </div>
  );
}
