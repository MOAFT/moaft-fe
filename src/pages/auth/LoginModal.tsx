import { useEffect } from 'react';
import googleLogo from '../../assets/landing/login-google.svg';
import kakaoLogo from '../../assets/landing/login-kakao.svg';
import closeIcon from '../../assets/landing/login-close.svg';
import errorIcon from '../../assets/landing/login-error.svg';

type LoginModalProps = {
  isOpen: boolean;
  onClose: () => void;
  authError?: boolean;
};

export default function LoginModal({ isOpen, onClose, authError = false }: LoginModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(33,34,39,0.6)]"
      onClick={onClose}
    >
      <div
        className="bg-surface-light border border-border-neutral-weak rounded-xl w-120 p-8 flex flex-col gap-6"
        onClick={e => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-modal-title"
      >
        {/* 헤더 */}
        <div className="flex gap-6 items-start w-full">
          <div className="flex flex-col gap-2 flex-1 min-w-0">
            <p id="login-modal-title" className="typo-ko-heading-1-bold text-fg-neutral-title">
              <span className="font-eng-brand font-bold" style={{ fontVariationSettings: '"opsz" 14, "wdth" 100' }}>
                Moaft
              </span>{' '}
              시작하기
            </p>
            <p className="typo-ko-body-regular text-fg-neutral-description">
              소셜 계정으로 인증하고 프롬프트 기록을 시작해 보세요.
            </p>
          </div>
          <button
            onClick={onClose}
            className="shrink-0 mt-0.5 size-11 -m-2.5 flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fg-neutral-title"
            aria-label="닫기"
          >
            <img src={closeIcon} alt="" className="size-6" />
          </button>
        </div>

        {/* 소셜 버튼 + 에러 */}
        <div className="flex flex-col gap-moaft-gap-m w-full">
          <button
            type="button"
            className="w-full h-12 border border-[#E0E0E9] rounded-xl bg-white flex items-center justify-center gap-2 typo-ko-body-regular text-[#1D1C2B] hover:bg-gray-50 transition-colors cursor-pointer"
          >
            <img src={googleLogo} alt="" className="size-[18px] shrink-0" />
            Google로 시작하기
          </button>

          <button
            type="button"
            className="w-full h-12 rounded-xl bg-[#FEE500] flex items-center justify-center gap-2 typo-ko-body-regular text-[rgba(0,0,0,0.85)] hover:brightness-95 transition-[filter] cursor-pointer"
          >
            <img src={kakaoLogo} alt="" className="size-[18px] shrink-0" />
            카카오로 시작하기
          </button>

          {authError && (
            <div className="flex gap-moaft-gap-s items-start p-moaft-padding-m rounded-moaft-m bg-[#fff1f2]">
              <img src={errorIcon} alt="" className="size-6 shrink-0" />
              <div className="flex flex-col gap-1 flex-1 min-w-0">
                <p className="typo-ko-label-1-medium text-[#ff2638]">
                  인증을 완료하지 못했어요
                </p>
                <p className="typo-ko-label-2-regular text-fg-neutral-description">
                  인증이 취소됐거나 일시적인 오류가 있었어요. 다시 시도해 주세요.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
