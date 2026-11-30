import primaryLogo from '../../assets/landing/logo-primary.svg';
import inverseLogo from '../../assets/landing/header-logo.svg';

type LogoProps = {
  variant?: 'primary' | 'inverse';
};

export default function Logo({ variant = 'primary' }: LogoProps) {
  const src = variant === 'inverse' ? inverseLogo : primaryLogo;
  return (
    <div className="relative overflow-hidden size-22.5 shrink-0">
      <img
        src={src}
        alt="Moaft"
        className="absolute block"
        style={{ width: 82.969, height: 24.055, left: 3.69, top: 33.05 }}
      />
    </div>
  );
}
