import Menu from "./Menu";

export type ActionMenuItem = {
  label: string;
  onClick: () => void;
  destructive?: boolean; // 삭제처럼 되돌리기 어려운 동작이면 빨간 글자로 표시
};

type ActionMenuProps = {
  items: ActionMenuItem[];
  className?: string;
};

// 더보기 버튼을 눌렀을 때 뜨는 글자형 메뉴 (수정하기, 복제해서 새 기록 만들기, 삭제하기 등)
export default function ActionMenu({ items, className = "" }: ActionMenuProps) {
  return (
    <Menu className={`!w-[188px] !max-w-none ${className}`}>
      <div role="menu" className="flex flex-col">
        {items.map((item) => (
          <button
            key={item.label}
            type="button"
            role="menuitem"
            onClick={item.onClick}
            className={`flex h-10 w-full items-center whitespace-nowrap rounded-moaft-s px-moaft-padding-xs text-left font-ko-body text-moaft-14 font-moaft-medium leading-moaft-20 hover:bg-fill-state-hover active:bg-fill-state-pressed focus-visible:outline-2 focus-visible:outline-border-primary-default ${
              item.destructive ? "text-fg-system-default" : "text-fg-neutral-title"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </Menu>
  );
}
