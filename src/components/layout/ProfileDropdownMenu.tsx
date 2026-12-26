import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

type ProfileDropdownMenuProps = {
  onClose: () => void;
};

export default function ProfileDropdownMenu({ onClose }: ProfileDropdownMenuProps) {
  const navigate = useNavigate();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handlePointerDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    }
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [onClose]);

  const items = [
    {
      label: "내 프로필 보기",
      onClick: () => { navigate("/mypage"); onClose(); },
      primary: false,
    },
    {
      label: "설정",
      onClick: () => { navigate("/settings/login-info"); onClose(); },
      primary: false,
    },
    {
      label: "로그아웃",
      onClick: () => { onClose(); },
      primary: true,
    },
  ];

  return (
    <div
      ref={ref}
      role="menu"
      className="absolute bottom-full left-0 z-50 mb-2 w-[168px] overflow-hidden rounded-moaft-m border border-border-neutral-default bg-surface-light shadow-[0px_4px_16px_rgba(33,34,39,0.1)]"
    >
      {items.map((item) => (
        <button
          key={item.label}
          type="button"
          role="menuitem"
          onClick={item.onClick}
          className={`flex w-full items-center px-moaft-padding-m py-moaft-padding-m typo-ko-label-2-medium hover:bg-fill-state-hover active:bg-fill-state-pressed focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-border-primary-default ${
            item.primary ? "text-fg-primary-default" : "text-fg-neutral-title"
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
