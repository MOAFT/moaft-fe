import { useEffect, useRef, useState } from "react";

import ActionButton from "../ui/ActionButton";
import Menu from "../ui/Menu";
import MenuItem from "../ui/MenuItem";

import iconPlus from "../../assets/icons/IconPlus.svg";
import iconText from "../../assets/icons/IconText.svg";
import iconLink from "../../assets/icons/IconLink.svg";

export type ResultAddType = "text" | "link";

type ResultAddMenuProps = {
  onSelect: (type: ResultAddType) => void; // 메뉴에서 고른 추가 방식
  disabled?: boolean;
};

// 결과물 업로드 제목 오른쪽의 [추가하기 +] 버튼과 메뉴 (텍스트 내용 추가, 링크 추가)
export default function ResultAddMenu({
  onSelect,
  disabled = false,
}: ResultAddMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // 메뉴 바깥을 누르거나 Esc를 누르면 닫기
  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const select = (type: ResultAddType) => {
    setIsOpen(false);
    onSelect(type);
  };

  return (
    <div ref={containerRef} className="relative shrink-0">
      <ActionButton
        label="추가하기"
        variant="tertiary"
        size="S"
        disabled={disabled}
        trailingIcon={<img src={iconPlus} alt="" aria-hidden="true" />}
        onClick={() => setIsOpen((open) => !open)}
      />

      {isOpen && (
        <div className="absolute right-0 top-full z-20 mt-2">
          <Menu className="!w-[188px] !max-w-none">
            <MenuItem
              label="텍스트 내용 추가"
              leadingIcon={<img src={iconText} alt="" className="size-5" />}
              showArrow={false}
              onClick={() => select("text")}
            />
            <MenuItem
              label="링크 추가"
              leadingIcon={<img src={iconLink} alt="" className="size-5" />}
              showArrow={false}
              onClick={() => select("link")}
            />
          </Menu>
        </div>
      )}
    </div>
  );
}
