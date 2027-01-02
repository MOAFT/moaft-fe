import { useEffect, useId, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import Logo from "../../components/ui/Logo";
import NavItemBrand from "../../components/layout/_NavItemBrand";
import ActionButton from "../../components/ui/ActionButton";
import IconButton from "../../components/ui/IconButton";

import iconHamburger from "../../assets/icons/IconHamburger.svg";
import iconCloseInverse from "../../assets/icons/IconCloseInverse.svg";

export type LandingTab = "about" | "explore" | "faq";

const NAV_ITEMS: { label: string; tab: LandingTab; path: string }[] = [
  { label: "모아프트는?", tab: "about", path: "/" },
  { label: "둘러보기", tab: "explore", path: "/discover" },
  { label: "자주 묻는 질문", tab: "faq", path: "/faq" },
];

type LandingHeaderProps = {
  activeTab: LandingTab;
  onOpenLogin?: () => void;
};

export default function LandingHeader({
  activeTab,
  onOpenLogin,
}: LandingHeaderProps) {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuId = useId();

  // Esc 또는 PC 화면 전환 시 모바일 메뉴 닫기
  useEffect(() => {
    if (!isMenuOpen) return;

    const mediaQuery = window.matchMedia("(min-width: 768px)");

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    };

    const handleResize = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    mediaQuery.addEventListener("change", handleResize);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      mediaQuery.removeEventListener("change", handleResize);
    };
  }, [isMenuOpen]);

  const handleStart = () => {
    setIsMenuOpen(false);

    if (onOpenLogin) {
      onOpenLogin();
    } else {
      navigate("/login");
    }
  };

  return (
    <header className="fixed left-0 right-0 top-0 z-50 flex flex-col bg-fill-primary-default">
      {/* 상단 헤더 */}
      <div className="flex h-14 w-full items-center justify-between px-moaft-padding-l md:h-auto md:min-h-24.25 md:px-8 md:py-1">
        {/* 로고 */}
        <Link
          to="/"
          onClick={() => setIsMenuOpen(false)}
          className="flex h-14 w-[72px] shrink-0 items-center justify-center rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fg-neutral-inverse md:h-auto md:w-auto"
          aria-label="Moaft 홈으로 이동"
        >
          <div className="scale-80 md:scale-100">
            <Logo variant="inverse" />
          </div>
        </Link>

        {/* PC 내비게이션 */}
        <nav
          aria-label="랜딩 페이지 메뉴"
          className="hidden items-center gap-moaft-gap-s md:flex"
        >
          {NAV_ITEMS.map(({ label, tab, path }) => (
            <NavItemBrand
              key={tab}
              label={label}
              href={path}
              selected={activeTab === tab}
            />
          ))}
        </nav>

        {/* PC 시작하기 */}
        <div className="hidden md:flex">
          <ActionButton
            label="시작하기"
            variant="secondary"
            onClick={handleStart}
          />
        </div>

        {/* 모바일 시작하기 및 메뉴 버튼 */}
        <div className="flex shrink-0 items-center gap-4 md:hidden">
          <ActionButton
            label="시작하기"
            variant="secondary"
            size="S"
            onClick={handleStart}
          />

          <IconButton
            icon={
              <img
                src={isMenuOpen ? iconCloseInverse : iconHamburger}
                alt=""
              />
            }
            size="L"
            variant="default"
            ariaLabel={isMenuOpen ? "메뉴 닫기" : "메뉴 열기"}
            ariaExpanded={isMenuOpen}
            ariaControls={menuId}
            onClick={() => setIsMenuOpen((open) => !open)}
          />
        </div>
      </div>

      {/* 모바일 내비게이션 */}
      <nav
        id={menuId}
        aria-label="모바일 랜딩 페이지 메뉴"
        className={`w-full flex-col gap-moaft-gap-xs px-moaft-padding-xs pb-6 pt-moaft-padding-s md:hidden ${
          isMenuOpen ? "flex" : "hidden"
        }`}
      >
        {NAV_ITEMS.map(({ label, tab, path }) => (
          <NavItemBrand
            key={tab}
            label={label}
            href={path}
            selected={activeTab === tab}
            className="w-full justify-start! py-moaft-padding-m!"
          />
        ))}
      </nav>
    </header>
  );
}