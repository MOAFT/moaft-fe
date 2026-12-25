import { useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../../components/layout/Sidebar";
import Header from "../../components/layout/Header";
import Toast from "../../components/ui/Toast";
import WithdrawModal from "../../components/mypage/WithdrawModal";

import defaultAvatar from "../../assets/icons/default_avatar.png";
import iconDown from "../../assets/icons/IconDown.svg";
import iconUp from "../../assets/icons/IconUp.svg";
import iconWarningWhite from "../../assets/icons/IconWarningWhite.svg";
import { MOCK_SETTINGS } from "../../mocks/mypage";

const TERMS_LIST = [
  {
    id: "service",
    label: "서비스 이용약관",
    content: `제1조 (목적)\n이 약관은 모아프트(이하 '서비스')가 제공하는 프롬프트 기록·공유 서비스의 이용 조건과 절차, 이용자와 서비스의 권리·의무 및 책임 사항을 정하는 것을 목적으로 합니다.\n\n제2조 (용어의 정의)\n'기록'은 이용자가 서비스에 작성·저장한 프롬프트와 제작·변화 과정을 말하며, '공개 기록'은 다른 이용자가 열람할 수 있도록 공개 범위를 설정한 기록을 말합니다.\n\n제3조 (약관의 효력 및 변경)\n서비스는 관련 법령을 어기지 않는 범위에서 약관을 변경할 수 있으며, 변경 시 적용일 7일 전부터 서비스 화면에 공지합니다. 이용자가 변경된 약관에 동의하지 않으면 이용을 중단하고 탈퇴할 수 있습니다.\n\n제4조 (기록의 권리와 공개)\n기록의 저작권은 작성한 이용자에게 있습니다. 이용자가 기록을 공개로 설정하면 다른 이용자가 해당 기록을 열람하고, 복제 권한을 허용한 경우 복제할 수 있습니다.`,
  },
  {
    id: "privacy",
    label: "개인정보 처리방침",
    content: `모아프트는 이용자의 개인정보를 소중히 여기며, 관련 법령에 따라 적절히 보호하고 처리합니다. 수집하는 개인정보의 항목, 수집 목적, 보유 기간 등을 아래와 같이 안내합니다.`,
  },
  {
    id: "policy",
    label: "운영 정책",
    content: `모아프트 운영 정책은 서비스의 건전하고 안전한 이용 환경을 유지하기 위한 규칙을 담고 있습니다. 이용자는 타인의 권리를 침해하거나 불법적인 콘텐츠를 업로드해서는 안 됩니다.`,
  },
];

function TermsAccordion({ label, content }: { label: string; content: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-col">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex h-11 min-w-11 items-center justify-start gap-moaft-gap-xs hover:opacity-70"
      >
        <span className="typo-ko-label-2-medium text-fg-neutral-description">{label}</span>
        <img
          src={open ? iconUp : iconDown}
          alt=""
          aria-hidden="true"
          className="size-5"
        />
      </button>
      {open && (
        <div
          data-lenis-prevent-wheel
          className="flex h-[200px] flex-col gap-moaft-gap-m overflow-y-auto rounded-moaft-s bg-surface-subtle px-moaft-padding-m py-moaft-padding-l"
        >
          {content.split("\n\n").map((paragraph, i) => {
            const lines = paragraph.split("\n");
            return (
              <div key={i} className="flex flex-col gap-moaft-gap-s">
                <p className="typo-ko-caption-medium text-fg-neutral-description">{lines[0]}</p>
                {lines.slice(1).map((line, j) => (
                  <p key={j} className="typo-ko-caption-regular text-fg-neutral-description">{line}</p>
                ))}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function SettingsPage() {
  const navigate = useNavigate();

  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(""), 3000);
  };

  const handleWithdraw = () => {
    // [API 연결] 회원탈퇴 API 호출
    setShowWithdrawModal(false);
    showToast("문제가 발생했어요. 다시 시도해주세요.");
  };

  return (
    <div className="flex h-dvh overflow-hidden">
      <Sidebar profileSrc={defaultAvatar} onBrandClick={() => navigate("/home")} />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <Header
          type="mypage"
          title="설정"
        />

        <main
          data-lenis-prevent-wheel
          className="flex-1 overflow-y-auto py-moaft-padding-xxxl"
        >
          <div className="mx-auto flex w-[740px] flex-col gap-moaft-gap-l">

            {/* 로그인 정보 */}
            <section className="flex flex-col gap-moaft-gap-l rounded-moaft-l border border-border-neutral-default bg-surface-light p-moaft-padding-xl">
              <p className="typo-ko-label-1-medium text-fg-neutral-caption">로그인 정보</p>
              <div className="flex flex-col gap-moaft-gap-l">
                <div className="flex flex-col gap-moaft-gap-xs">
                  <p className="typo-ko-label-2-regular text-fg-neutral-caption">로그인 방법</p>
                  <p className="typo-ko-label-1-regular text-fg-neutral-title">{MOCK_SETTINGS.loginMethod}</p>
                </div>
                <div className="flex flex-col gap-moaft-gap-xs">
                  <p className="typo-ko-label-2-regular text-fg-neutral-caption">이메일</p>
                  <p className="typo-ko-label-1-regular text-fg-neutral-title">{MOCK_SETTINGS.email}</p>
                </div>
                <div className="flex flex-col gap-moaft-gap-xs">
                  <p className="typo-ko-label-2-regular text-fg-neutral-caption">가입일</p>
                  <p className="typo-ko-label-1-regular text-fg-neutral-title">{MOCK_SETTINGS.joinDate}</p>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setShowWithdrawModal(true)}
                    className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center typo-ko-label-2-medium text-fg-system-strong hover:opacity-70"
                  >
                    탈퇴하기
                  </button>
                </div>
              </div>
            </section>

            {/* 약관 및 정책 */}
            <section className="flex flex-col gap-moaft-gap-s rounded-moaft-l border border-border-neutral-default bg-surface-light p-moaft-padding-xl">
              <p className="typo-ko-label-1-medium text-fg-neutral-caption">약관 및 정책</p>
              <div className="flex flex-col gap-moaft-gap-xs">
                {TERMS_LIST.map((item) => (
                  <TermsAccordion key={item.id} label={item.label} content={item.content} />
                ))}
              </div>
            </section>
          </div>
        </main>
      </div>

      {/* 회원탈퇴 모달 */}
      {showWithdrawModal && (
        <WithdrawModal
          handle={MOCK_SETTINGS.handle}
          onConfirm={handleWithdraw}
          onClose={() => setShowWithdrawModal(false)}
        />
      )}

      {/* 토스트 */}
      {toastMessage && (
        <Toast
          message={toastMessage}
          leadingIcon={<img src={iconWarningWhite} alt="" aria-hidden="true" className="size-6" />}
          className="fixed left-1/2 top-6 z-50 -translate-x-1/2"
        />
      )}
    </div>
  );
}
