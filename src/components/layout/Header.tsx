import { type ReactNode, useEffect, useState } from "react";
import IconButton from "../ui/IconButton";
import TextButton from "../ui/TextButton";
import AutoSaveIndicator from "../ui/AutoSaveIndicator";
import Breadcrumb from "./Breadcrumb";

import iconClose from "../../assets/icons/IconClose.svg";
import iconMeatball from "../../assets/icons/IconMeatball.svg";

type HeaderProps = {
  type?: "record" | "explore" | "title" | "mypage" | "mypage-edit";
  title?: string;
  breadcrumbType?: "step1" | "step2" | "step3";
  onBackClick?: () => void;
  onSaveClick?: () => void;
  saveDisabled?: boolean;
  saveStatus?: "saving" | "saved" | null;
  savedAtText?: string;
  onStep1Click?: () => void;
  onStep2Click?: () => void;
  onStep3Click?: () => void;
  onMoreClick?: () => void;
  rightContent?: ReactNode;
  className?: string;
};

export default function Header({
  type = "record",
  title = "제작 과정 기록하기",
  breadcrumbType = "step1",
  onBackClick,
  onSaveClick,
  saveDisabled,
  saveStatus,
  savedAtText = "",
  onStep1Click,
  onStep2Click,
  onStep3Click,
  onMoreClick,
  rightContent,
  className = "",
}: HeaderProps) {
  const isRecord = type === "record";
  const isMypage = type === "mypage";
  const isMypageEdit = type === "mypage-edit";
  const [isOffline, setIsOffline] = useState(() => !navigator.onLine);

  // 네트워크 연결 상태 갱신
  useEffect(() => {
    const updateNetworkStatus = () => setIsOffline(!navigator.onLine);

    window.addEventListener("online", updateNetworkStatus);
    window.addEventListener("offline", updateNetworkStatus);

    return () => {
      window.removeEventListener("online", updateNetworkStatus);
      window.removeEventListener("offline", updateNetworkStatus);
    };
  }, []);

  // Title·mypage: 페이지 제목 및 선택적 우측 콘텐츠
  if (type === "title" || isMypage) {
    return (
      <header
        className={`flex h-[84px] w-full shrink-0 items-center justify-between gap-moaft-gap-l bg-surface-light px-moaft-padding-xxl py-moaft-padding-l ${className}`}
      >
        <h1 className="shrink-0 typo-ko-heading-1-bold text-fg-neutral-title">
          {title}
        </h1>

        {rightContent}
      </header>
    );
  }

  // mypage-edit: 프로필 수정
  if (isMypageEdit) {
    return (
      <header
        className={`flex h-[84px] w-full shrink-0 items-center justify-between border-b border-border-neutral-weak bg-surface-light px-moaft-padding-xl py-moaft-padding-l ${className}`}
      >
        <div className="flex items-center gap-moaft-gap-s">
          {onBackClick && (
            <IconButton
              icon={<img src={iconClose} alt="" aria-hidden="true" />}
              size="L"
              variant="default"
              ariaLabel="뒤로가기"
              onClick={onBackClick}
            />
          )}

          <h1 className="typo-ko-heading-2-bold text-fg-neutral-title">
            {title}
          </h1>
        </div>

        {onSaveClick && (
          <TextButton
            label="저장하기"
            color="primary"
            disabled={saveDisabled}
            onClick={onSaveClick}
          />
        )}
      </header>
    );
  }

  return (
    <header
      className={`sticky top-0 z-40 flex h-[84px] w-full shrink-0 items-center gap-moaft-gap-l border-b border-border-neutral-weak bg-surface-light px-moaft-padding-xl py-moaft-padding-l ${className}`}
    >
      {/* 왼쪽 뒤로가기 버튼 및 제목 */}
      <div className="flex min-w-0 flex-1 items-center gap-moaft-gap-s">
        <IconButton
          icon={<img src={iconClose} alt="" />}
          size="L"
          variant="default"
          ariaLabel="뒤로가기"
          onClick={onBackClick}
        />

        <h1 className="min-w-0 truncate typo-ko-heading-2-bold text-fg-neutral-title">
          {title}
        </h1>
      </div>

      {/* Record 타입의 진행 단계 */}
      {isRecord && (
        <div className="shrink-0">
          <Breadcrumb
            type={breadcrumbType}
            step1Label="기록 정리하기"
            step2Label="내용 편집하기"
            step3Label="설정 및 미리보기"
            onStep1Click={onStep1Click}
            onStep2Click={onStep2Click}
            onStep3Click={onStep3Click}
          />
        </div>
      )}

      {/* 오른쪽 액션 영역 */}
      <div className="flex min-w-0 flex-1 items-center justify-end gap-moaft-gap-l">
        {isRecord ? (
          <>
            <AutoSaveIndicator
              status={saveStatus ?? null}
              savedAtText={savedAtText}
              isOffline={isOffline}
            />

            <TextButton
              label="임시저장"
              color="primary"
              disabled={saveDisabled}
              onClick={onSaveClick}
            />
          </>
        ) : (
          <IconButton
            icon={<img src={iconMeatball} alt="" />}
            size="L"
            variant="fill"
            ariaLabel="더보기"
            onClick={onMoreClick}
          />
        )}
      </div>
    </header>
  );
}