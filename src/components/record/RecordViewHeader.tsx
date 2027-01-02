import { useEffect, useRef, useState } from "react";

import IconButton from "../ui/IconButton";
import ActionMenu, { type ActionMenuItem } from "../ui/ActionMenu";

import iconBack from "../../assets/icons/IconBack.svg";
import iconBackSmall from "../../assets/icons/IconBackSmall.svg";
import iconLock from "../../assets/icons/IconLock.svg";
import iconBookmark from "../../assets/icons/IconBookmark.svg";
import iconShare from "../../assets/icons/IconShare.svg";
import iconDuplicate from "../../assets/icons/IconDuplicate.svg";
import iconMeatball from "../../assets/icons/IconMeatball.svg";

type RecordViewHeaderProps = {
  title: string;
  isPrivate?: boolean;
  bookmarkCount: number;
  isMine: boolean;
  onBackClick: () => void;
  onShareClick: () => void;
  onDuplicateClick: () => void;
  onEditClick?: () => void;
  onDeleteClick?: () => void;
};

// 저장된 기록 상세 화면의 헤더
export default function RecordViewHeader({
  title,
  isPrivate = false,
  bookmarkCount,
  isMine,
  onBackClick,
  onShareClick,
  onDuplicateClick,
  onEditClick,
  onDeleteClick,
}: RecordViewHeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // 메뉴 바깥을 누르거나 Esc를 누르면 닫기
  useEffect(() => {
    if (!isMenuOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);

  const closeAnd = (action?: () => void) => () => {
    setIsMenuOpen(false);
    action?.();
  };

  // PC 더보기 메뉴
  const menuItems: ActionMenuItem[] = [
    ...(isMine
      ? [{ label: "수정하기", onClick: closeAnd(onEditClick) }]
      : []),
    {
      label: "복제해서 새 기록 만들기",
      onClick: closeAnd(onDuplicateClick),
    },
    ...(isMine
      ? [
          {
            label: "삭제하기",
            onClick: closeAnd(onDeleteClick),
            destructive: true,
          },
        ]
      : []),
  ];

  // 모바일에서는 공유 버튼도 더보기 메뉴에서 제공
  const mobileMenuItems: ActionMenuItem[] = [
    ...(!isPrivate
      ? [
          {
            label: "공유하기",
            onClick: closeAnd(onShareClick),
          },
        ]
      : []),
    ...menuItems,
  ];

  return (
    <header className="z-40 flex h-14 shrink-0 items-center gap-moaft-gap-l bg-surface-light px-moaft-padding-l py-moaft-padding-m md:h-[84px] md:border-b md:border-border-neutral-weak md:px-moaft-padding-xl md:py-moaft-padding-l">
      <div className="flex min-w-0 flex-1 items-center gap-moaft-gap-s">
        {/* 모바일 뒤로가기 */}
        <div className="flex shrink-0 md:hidden">
          <IconButton
            icon={<img src={iconBackSmall} alt="" />}
            size="S"
            ariaLabel="이전 화면"
            onClick={onBackClick}
          />
        </div>

        {/* PC 뒤로가기 */}
        <div className="hidden shrink-0 md:flex">
          <IconButton
            icon={<img src={iconBack} alt="" />}
            ariaLabel="이전 화면"
            onClick={onBackClick}
          />
        </div>

        <div className="flex min-w-0 items-center gap-moaft-gap-xs">
          <h1 className="min-w-0 truncate typo-ko-headline-semibold text-fg-neutral-title md:typo-ko-heading-2-bold">
            {title}
          </h1>

          {isPrivate && (
            <img
              src={iconLock}
              alt="비공개 기록"
              className="size-6 shrink-0"
            />
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-moaft-gap-m md:gap-moaft-gap-l">
        {/* 북마크 */}
        <div className="flex items-center gap-moaft-gap-xs md:gap-moaft-gap-s">
          <IconButton
            icon={<img src={iconBookmark} alt="" />}
            ariaLabel={`북마크, 현재 ${bookmarkCount}개`}
            // [API 연결] 북마크 추가·해제 API
          />

          <span className="typo-eng-body-semibold text-fg-neutral-title">
            {bookmarkCount}
          </span>
        </div>

        {/* PC 공유 버튼 */}
        <div className="hidden md:flex">
          <IconButton
            icon={<img src={iconShare} alt="" />}
            ariaLabel="기록 공유하기"
            disabled={isPrivate}
            onClick={onShareClick}
          />
        </div>

        {/* PC 복제 버튼 */}
        <div className="hidden md:flex">
          <IconButton
            icon={<img src={iconDuplicate} alt="" />}
            ariaLabel="복제해서 새 기록 만들기"
            onClick={onDuplicateClick}
          />
        </div>

        {/* 더보기 */}
        <div ref={menuRef} className="relative flex">
          <IconButton
            icon={<img src={iconMeatball} alt="" />}
            ariaLabel="기록 더보기"
            ariaExpanded={isMenuOpen}
            onClick={() => setIsMenuOpen((open) => !open)}
          />

          {isMenuOpen && (
            <>
              <div className="hidden md:block">
                <ActionMenu
                  items={menuItems}
                  className="absolute right-0 top-10 z-50"
                />
              </div>

              <div className="md:hidden">
                <ActionMenu
                  items={mobileMenuItems}
                  className="absolute right-0 top-10 z-50"
                />
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}