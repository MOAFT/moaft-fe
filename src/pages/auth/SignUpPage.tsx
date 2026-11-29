import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Logo from '../../components/ui/Logo';
import ActionButton from '../../components/ui/ActionButton';
import CheckBox from '../../components/ui/CheckBox';
import Divider from '../../components/ui/Divider';
import TextButton from '../../components/ui/TextButton';
import TextField from '../../components/ui/TextField';

// ─── Shared layout ──────────────────────────────────────────────

function AuthTopBar() {
  return (
    <div className="flex items-center px-8 py-1 shrink-0 w-full">
      <Logo variant="primary" />
    </div>
  );
}

function AuthCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center w-full py-moaft-padding-l px-1 overflow-clip">
      <div className="bg-surface-light border border-border-neutral-weak rounded-xl w-165 p-8 flex flex-col gap-6">
        {children}
      </div>
    </div>
  );
}

// ─── Step 1: 아이디 · 닉네임 ────────────────────────────────────

const USER_ID_RE = /^[a-z0-9_]{4,10}$/;

function Step1({ onNext }: { onNext: () => void }) {
  const [userId, setUserId] = useState('');
  const [nickname, setNickname] = useState('');
  const [userIdTouched, setUserIdTouched] = useState(false);
  const [nicknameTouched, setNicknameTouched] = useState(false);

  const userIdValid = USER_ID_RE.test(userId);
  const nicknameValid = nickname.length >= 2 && nickname.length <= 10;
  const canNext = userIdValid && nicknameValid;

  const userIdError = userIdTouched && userId.length > 0 && !userIdValid
    ? '영문 소문자·숫자·밑줄(_)만 사용할 수 있어요 (4–10자)'
    : undefined;
  const nicknameError = nicknameTouched && nickname.length > 0 && !nicknameValid
    ? '2자 이상 입력해 주세요'
    : undefined;

  return (
    <AuthCard>
      <p className="typo-ko-label-2-medium text-fg-primary-default w-full">
        1/2&nbsp;&nbsp;필수 정보
      </p>

      <div className="flex flex-col gap-2 w-full">
        <p className="typo-ko-heading-1-bold text-fg-neutral-title">
          아이디와 닉네임을 정해 주세요
        </p>
        <p className="typo-ko-body-regular text-fg-neutral-description">
          아이디는 가입 후에 바꿀 수 없어요
        </p>
      </div>

      <div className="flex flex-col gap-6 w-full">
        <TextField
          id="userId"
          label="아이디"
          placeholder="아이디를 입력해 주세요"
          value={userId}
          maxLength={10}
          caption="영문 소문자·숫자·밑줄, 4–10자"
          errorMessage={userIdError}
          onChange={v => { setUserIdTouched(true); setUserId(v); }}
        />
        <TextField
          id="nickname"
          label="닉네임"
          placeholder="닉네임을 입력해 주세요"
          value={nickname}
          maxLength={10}
          caption="2–10자로 입력해 주세요"
          errorMessage={nicknameError}
          onChange={v => { setNicknameTouched(true); setNickname(v); }}
        />
      </div>

      <ActionButton
        label="다음"
        variant="primary"
        size="L"
        fullWidth
        disabled={!canNext}
        onClick={onNext}
      />
    </AuthCard>
  );
}

// ─── Terms content ──────────────────────────────────────────────

const TERMS_SERVICE_CONTENT = [
  {
    title: '제1조 (목적)',
    body: "이 약관은 모아프트(이하 '서비스')가 제공하는 프롬프트 기록·공유 서비스의 이용 조건과 절차, 이용자와 서비스의 권리·의무 및 책임 사항을 정하는 것을 목적으로 합니다.",
  },
  {
    title: '제2조 (용어의 정의)',
    body: "'기록'은 이용자가 서비스에 작성·저장한 프롬프트와 제작·변화 과정을 말하며, '공개 기록'은 다른 이용자가 열람할 수 있도록 공개 범위를 설정한 기록을 말합니다.",
  },
  {
    title: '제3조 (약관의 효력 및 변경)',
    body: '서비스는 관련 법령을 어기지 않는 범위에서 약관을 변경할 수 있으며, 변경 시 적용일 7일 전부터 서비스 화면에 공지합니다. 이용자가 변경된 약관에 동의하지 않으면 이용을 중단하고 탈퇴할 수 있습니다.',
  },
  {
    title: '제4조 (기록의 권리와 공개)',
    body: '기록의 저작권은 작성한 이용자에게 있습니다. 이용자가 기록을 공개로 설정하면 다른 이용자가 해당 기록을 열람하고, 복제 권한을 허용한 경우 복제할 수 있습니다.',
  },
];

// ─── Step 2: 약관 동의 ──────────────────────────────────────────

function Step2({ onPrev, onSubmit }: { onPrev: () => void; onSubmit: () => void }) {
  const [termsService, setTermsService] = useState(false);
  const [termsPrivacy, setTermsPrivacy] = useState(false);
  const [showTermsPanel, setShowTermsPanel] = useState(false);

  const allChecked = termsService && termsPrivacy;

  const handleAllAgree = (v: boolean) => {
    setTermsService(v);
    setTermsPrivacy(v);
  };

  return (
    <AuthCard>
      <p className="typo-ko-label-2-medium text-fg-primary-default w-full">
        2/2&nbsp;&nbsp;약관 동의
      </p>

      <div className="flex flex-col gap-2 w-full">
        <p className="typo-ko-heading-1-bold text-fg-neutral-title">
          약관에 동의해 주세요
        </p>
        <p className="typo-ko-body-regular text-fg-neutral-description">
          서비스를 이용하려면 필수 약관 동의가 필요해요.
        </p>
      </div>

      <div className="flex flex-col gap-2 w-full">
        {/* 이용약관 */}
        <div className="flex items-center justify-between w-full">
          <CheckBox
            checked={termsService}
            label="[필수] 이용약관에 동의합니다"
            onChange={v => { setTermsService(v); if (!v) setShowTermsPanel(false); }}
          />
          <TextButton
            label={showTermsPanel ? '닫기' : '보기'}
            onClick={() => setShowTermsPanel(p => !p)}
          />
        </div>

        {/* 이용약관 패널 */}
        {showTermsPanel && (
          <div className="bg-surface-subtle rounded-moaft-m p-moaft-padding-l h-49.25 overflow-y-auto flex flex-col gap-moaft-gap-m w-full">
            {TERMS_SERVICE_CONTENT.map(({ title, body }) => (
              <div key={title} className="flex flex-col gap-2">
                <p className="typo-ko-label-2-medium text-fg-neutral-title">{title}</p>
                <p className="typo-ko-label-2-regular text-fg-neutral-description">{body}</p>
              </div>
            ))}
          </div>
        )}

        {/* 개인정보 수집·이용 */}
        <div className="flex items-center justify-between w-full">
          <CheckBox
            checked={termsPrivacy}
            label="[필수] 개인정보 수집·이용에 동의합니다"
            onChange={setTermsPrivacy}
          />
          <TextButton label="보기" />
        </div>

        <Divider />

        {/* 전체 동의 */}
        <CheckBox
          checked={allChecked}
          label="전체 동의"
          onChange={handleAllAgree}
        />
      </div>

      <div className="flex gap-moaft-gap-m w-full">
        <ActionButton
          label="이전"
          variant="secondary"
          size="L"
          onClick={onPrev}
        />
        <ActionButton
          label="가입 완료"
          variant="primary"
          size="L"
          fullWidth
          disabled={!allChecked}
          onClick={onSubmit}
        />
      </div>
    </AuthCard>
  );
}

// ─── Page ───────────────────────────────────────────────────────

export default function SignUpPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);

  return (
    <div className="bg-surface-subtle flex flex-col items-start w-full min-h-screen">
      <AuthTopBar />
      {step === 1 ? (
        <Step1 onNext={() => setStep(2)} />
      ) : (
        <Step2
          onPrev={() => setStep(1)}
          onSubmit={() => navigate('/home')}
        />
      )}
    </div>
  );
}
