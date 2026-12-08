import { useEffect, useRef, useState } from "react";

import IconButton from "../ui/IconButton";
import ActionMenu, { type ActionMenuItem } from "../ui/ActionMenu";

import iconBack from "../../assets/icons/IconBack.svg";
import iconLock from "../../assets/icons/IconLock.svg";
import iconBookmark from "../../assets/icons/IconBookmark.svg";
import iconShare from "../../assets/icons/IconShare.svg";
import iconDuplicate from "../../assets/icons/IconDuplicate.svg";
import iconMeatball from "../../assets/icons/IconMeatball.svg";

type RecordViewHeaderProps = {
  title: string;
  isPrivate?: boolean; // 비공개 기록이면 제목 옆에 자물쇠 표시
  bookmarkCount: number;
  isMine: boolean; // 내 기록이면 더보기 메뉴에 수정·삭제 표시
  onBackClick: () => void;
  onShareClick: () => void;
  onDuplicateClick: () => void;
  onEditClick?: () => void;
  onDeleteClick?: () => void;
};

// 저장된 기록 상세 화면의 헤더 (제작 과정·생성 모음 공통)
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
      if (!menuRef.current?.contains(event.target as Node)) setIsMenuOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMenuOpen(false);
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

  // 타인의 기록: 복제 / 내 기록: 수정, 복제, 삭제
  const menuItems: ActionMenuItem[] = [
    ...(isMine ? [{ label: "수정하기", onClick: closeAnd(onEditClick) }] : []),
    { label: "복제해서 새 기록 만들기", onClick: closeAnd(onDuplicateClick) },
    ...(isMine
      ? [{ label: "삭제하기", onClick: closeAnd(onDeleteClick), destructive: true }]
      : []),
  ];

  return (
    <header className="z-40 flex h-[84px] shrink-0 items-center gap-moaft-gap-l border-b border-border-neutral-weak bg-surface-light px-moaft-padding-xl py-moaft-padding-l">
      <div className="flex min-w-0 flex-1 items-center gap-moaft-gap-s">
        <IconButton
          icon={<img src={iconBack} alt="" />}
          ariaLabel="이전 화면"
          onClick={onBackClick}
        />
        <div className="flex min-w-0 items-center gap-moaft-gap-xs">
          <h1 className="truncate typo-ko-heading-2-bold text-fg-neutral-title">
            {title}
          </h1>
          {isPrivate && (
            <img src={iconLock} alt="비공개 기록" className="size-6 shrink-0" />
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-moaft-gap-l">
        <div className="flex items-center gap-moaft-gap-s">
          <IconButton
            icon={<img src={iconBookmark} alt="" />}
            ariaLabel={`북마크, 현재 ${bookmarkCount}개`}
            // [API 연결] 북마크 추가·해제 API
          />
          <span className="typo-eng-body-semibold text-fg-neutral-title">
            {bookmarkCount}
          </span>
        </div>
        <IconButton
          icon={<img src={iconShare} alt="" />}
          ariaLabel="기록 공유하기"
          disabled={isPrivate}
          onClick={onShareClick}
        />
        <IconButton
          icon={<img src={iconDuplicate} alt="" />}
          ariaLabel="복제해서 새 기록 만들기"
          onClick={onDuplicateClick}
        />

        <div ref={menuRef} className="relative flex">
          <IconButton
            icon={<img src={iconMeatball} alt="" />}
            ariaLabel="기록 더보기"
            onClick={() => setIsMenuOpen((open) => !open)}
          />
          {isMenuOpen && (
            <ActionMenu items={menuItems} className="absolute right-0 top-10 z-50" />
          )}
        </div>
      </div>
    </header>
  );
}
