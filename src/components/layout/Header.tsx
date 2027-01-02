import { type ReactNode, useEffect, useState } from "react";
import IconButton from "../ui/IconButton";
import TextButton from "../ui/TextButton";
import AutoSaveIndicator from "../ui/AutoSaveIndicator";
import Breadcrumb from "./Breadcrumb";

import iconBack from "../../assets/icons/IconBack.svg";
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
  mobileActions?: ReactNode;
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
  mobileActions,
  className = "",
}: HeaderProps) {
  const isRecord = type === "record";
  const isMypage = type === "mypage";
  const isMypageEdit = type === "mypage-edit";
  const [isOffline, setIsOffline] = useState(() => !navigator.onLine);

  const onPreviousClick =
    breadcrumbType === "step3"
      ? onStep2Click
      : breadcrumbType === "step2"
        ? onStep1Click
        : undefined;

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
              icon={<img src={iconBack} alt="" aria-hidden="true" />}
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
      className={`sticky top-0 z-40 flex w-full shrink-0 items-center gap-moaft-gap-l bg-surface-light ${
        isRecord
          ? "h-14 px-moaft-padding-l py-moaft-padding-m md:h-[84px] md:border-b md:border-border-neutral-weak md:px-moaft-padding-xl md:py-moaft-padding-l"
          : "h-[84px] border-b border-border-neutral-weak px-moaft-padding-xl py-moaft-padding-l"
      } ${className}`}
    >
      {/* 왼쪽 버튼 및 제목 */}
      <div className="flex min-w-0 flex-1 items-center gap-moaft-gap-s">
        {isRecord ? (
          <>
            <div className="flex shrink-0 md:hidden">
              <IconButton
                icon={<img src={iconClose} alt="" />}
                size="L"
                variant="default"
                ariaLabel="기록하기 닫기"
                onClick={onBackClick}
              />
            </div>

            <div className="hidden shrink-0 md:flex">
              <IconButton
                icon={<img src={iconBack} alt="" />}
                size="L"
                variant="default"
                ariaLabel="뒤로가기"
                onClick={onBackClick}
              />
            </div>
          </>
        ) : (
          <IconButton
            icon={<img src={iconBack} alt="" />}
            size="L"
            variant="default"
            ariaLabel="뒤로가기"
            onClick={onBackClick}
          />
        )}

        <h1
          className={`min-w-0 truncate text-fg-neutral-title ${
            isRecord
              ? "typo-ko-headline-semibold md:typo-ko-heading-2-bold"
              : "typo-ko-heading-2-bold"
          }`}
        >
          {title}
        </h1>
      </div>

      {/* PC 기록 작성 진행 단계 */}
      {isRecord && (
        <div className="hidden shrink-0 md:block">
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
      <div
        className={`flex items-center justify-end gap-moaft-gap-l ${
          isRecord
            ? "shrink-0 md:min-w-0 md:flex-1"
            : "min-w-0 flex-1"
        }`}
      >
        {isRecord ? (
          <>
            {/* PC 자동저장 상태 */}
            <div className="max-md:sr-only md:contents">
              <AutoSaveIndicator
                status={saveStatus ?? null}
                savedAtText={savedAtText}
                isOffline={isOffline}
              />
            </div>

            {/* PC 임시저장 */}
            <div className="hidden md:flex">
              <TextButton
                label="임시저장"
                color="primary"
                disabled={saveDisabled}
                onClick={onSaveClick}
              />
            </div>

            {/* 모바일 액션 */}
            <div className="flex shrink-0 items-center gap-moaft-gap-l md:hidden">
              {mobileActions !== undefined ? (
                mobileActions
              ) : (
                <>
                  {onPreviousClick && (
                    <TextButton
                      label="이전"
                      color="primary"
                      onClick={onPreviousClick}
                    />
                  )}

                  {onSaveClick && (
                    <TextButton
                      label="임시저장"
                      color="primary"
                      disabled={saveDisabled}
                      onClick={onSaveClick}
                    />
                  )}
                </>
              )}
            </div>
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