import { Link, useNavigate } from 'react-router-dom';
import Logo from '../../components/ui/Logo';
import NavItemBrand from '../../components/layout/_NavItemBrand';
import ActionButton from '../../components/ui/ActionButton';

export type LandingTab = 'about' | 'explore' | 'faq';

const NAV_ITEMS: { label: string; tab: LandingTab; path: string }[] = [
  { label: '모아프트는?', tab: 'about', path: '/' },
  { label: '둘러보기', tab: 'explore', path: '/discover' },
  { label: '자주 묻는 질문', tab: 'faq', path: '/faq' },
];

export default function LandingHeader({ activeTab, onOpenLogin }: { activeTab: LandingTab; onOpenLogin?: () => void }) {
  const navigate = useNavigate();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-fill-primary-default flex items-center justify-between min-h-24.25 px-8 py-1">
      <Link
        to="/"
        className="rounded-sm focus-visible:ring-2 focus-visible:ring-fg-neutral-title focus-visible:outline-none"
        aria-label="Moaft 홈으로 이동"
      >
        <Logo variant="inverse" />
      </Link>
      <nav className="flex gap-moaft-gap-s items-center">
        {NAV_ITEMS.map(({ label, tab, path }) => (
          <NavItemBrand
            key={tab}
            label={label}
            href={path}
            selected={activeTab === tab}
          />
        ))}
      </nav>
      <ActionButton
        label="시작하기"
        variant="secondary"
        onClick={onOpenLogin ?? (() => navigate('/login'))}
      />
    </header>
  );
}
