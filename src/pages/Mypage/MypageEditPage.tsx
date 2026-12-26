import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../../components/layout/Sidebar";
import Header from "../../components/layout/Header";
import Avatar from "../../components/ui/Avatar";
import ActionButton from "../../components/ui/ActionButton";
import TextField from "../../components/ui/TextField";
import TextArea from "../../components/ui/TextArea";
import ToggleControl from "../../components/ui/ToggleControl";
import TagChip from "../../components/ui/TagChip";
import Dialog from "../../components/ui/Dialog";
import Toast from "../../components/ui/Toast";
import TagInputModal from "../../components/mypage/TagInputModal";

import defaultAvatar from "../../assets/icons/default_avatar.png";
import iconEdit from "../../assets/icons/IconEdit.svg";
import iconPlus from "../../assets/icons/IconPlus.svg";
import iconWarningWhite from "../../assets/icons/IconWarningWhite.svg";

import { MOCK_MYPAGE_PROFILE } from "../../mocks/mypage";

const MAX_TAGS = 10;
const MAX_LINKS = 3;

export default function MypageEditPage() {
  const navigate = useNavigate();
  const profile = MOCK_MYPAGE_PROFILE;

  const initialLinks = (() => {
    const filled = profile.links.map((l) => ({ name: l.label, url: l.href }));
    while (filled.length < MAX_LINKS) filled.push({ name: "", url: "" });
    return filled;
  })();

  const [isPublic, setIsPublic] = useState(profile.isPublic);
  const [nickname, setNickname] = useState(profile.nickname);
  const [bio, setBio] = useState(profile.bio ?? "");
  const [tags, setTags] = useState<string[]>(profile.tags ?? []);
  const [links, setLinks] = useState(initialLinks);

  const nicknameRef = useRef<HTMLInputElement>(null);
  const [nicknameTouched, setNicknameTouched] = useState(false);
  const [showExitDialog, setShowExitDialog] = useState(false);
  const [showTagModal, setShowTagModal] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const isDirty =
    isPublic !== profile.isPublic ||
    nickname !== profile.nickname ||
    bio !== (profile.bio ?? "") ||
    tags.length !== profile.tags.length ||
    tags.some((t, i) => t !== profile.tags[i]) ||
    links.some((l, i) => l.name !== initialLinks[i].name || l.url !== initialLinks[i].url);

  const nicknameError = nicknameTouched && nickname.length === 0 ? "필수 항목이에요." : undefined;

  const handleBack = () => {
    if (isDirty) {
      setShowExitDialog(true);
    } else {
      navigate("/mypage");
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(""), 3000);
  };

  const handleSave = () => {
    if (nickname.length === 0) {
      setNicknameTouched(true);
      showToast("닉네임은 필수 항목이에요.");
      nicknameRef.current?.focus();
      return;
    }
    // [API 연결] 프로필 저장 API 호출
    try {
      navigate("/mypage");
    } catch {
      showToast("변경 사항을 저장하지 못했어요. 다시 시도해주세요.");
    }
  };

  const handleLinkChange = (index: number, field: "name" | "url", value: string) => {
    setLinks((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  return (
    <div className="flex h-dvh overflow-hidden">
      <Sidebar profileSrc={defaultAvatar} onBrandClick={() => navigate("/home")} />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <Header
          type="mypage-edit"
          title="프로필 수정"
          onBackClick={handleBack}
          onSaveClick={handleSave}
          saveDisabled={!isDirty}
        />

        {/* 스크롤 영역 */}
        <main
          data-lenis-prevent-wheel
          className="flex-1 overflow-y-auto px-moaft-padding-xxl py-moaft-gap-xl"
        >
          <div className="mx-auto flex max-w-[740px] flex-col gap-moaft-gap-l">

            {/* 프로필 설정 */}
            <section className="flex flex-col gap-moaft-gap-l rounded-moaft-l border border-border-neutral-default bg-surface-light p-moaft-padding-xl">
              <p className="typo-ko-label-1-medium text-fg-neutral-caption">프로필 설정</p>
              <div className="flex items-center justify-between gap-moaft-gap-l">
                <ToggleControl
                  checked={isPublic}
                  label={isPublic ? "공개" : "비공개"}
                  onChange={setIsPublic}
                />
                <p className="typo-ko-body-regular text-fg-neutral-description">
                  {isPublic
                    ? "내 프로필 정보와 공개기록 목록이 노출돼요."
                    : "내 ID, 닉네임이 노출돼요."}
                </p>
              </div>
            </section>

            {/* 기본 정보 */}
            <section className="flex flex-col gap-moaft-gap-l rounded-moaft-l border border-border-neutral-default bg-surface-light p-moaft-padding-xl">
              <p className="typo-ko-label-1-medium text-fg-neutral-caption">기본 정보</p>
              <div className="flex gap-moaft-gap-xl items-start">
                {/* 아바타 + 편집 버튼 */}
                <div className="relative shrink-0 self-start">
                  <Avatar fallbackSrc={defaultAvatar} alt="프로필 이미지" size="L" />
                  <button
                    type="button"
                    aria-label="프로필 이미지 변경"
                    className="absolute -bottom-1 -right-1 flex size-8 items-center justify-center rounded-moaft-full bg-fill-layer-overlay hover:shadow-[inset_0_0_0_9999px_var(--color-fill-state-hover)]"
                  >
                    <img src={iconEdit} alt="" aria-hidden="true" className="size-5 brightness-0 invert" />
                  </button>
                </div>

                {/* 입력 필드 */}
                <div className="flex min-w-0 flex-1 flex-col gap-moaft-gap-l">
                  <div className="flex gap-moaft-gap-m">
                    <div className="w-[220px] shrink-0">
                      <TextField
                        id="handle"
                        label="아이디"
                        value={profile.handle}
                        onChange={() => {}}
                        disabled
                        showCaption={false}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <TextField
                        ref={nicknameRef}
                        id="nickname"
                        label="닉네임"
                        value={nickname}
                        onChange={(v) => {
                          setNickname(v);
                          setNicknameTouched(true);
                        }}
                        maxLength={10}
                        errorMessage={nicknameError}
                        placeholder="닉네임을 입력해 주세요"
                      />
                    </div>
                  </div>
                  <TextArea
                    id="bio"
                    label="소개"
                    value={bio}
                    onChange={setBio}
                    maxLength={200}
                    showCounter
                    showCaption={false}
                    placeholder="나를 소개해 보세요"
                  />
                </div>
              </div>
            </section>

            {/* 관심 */}
            <section className="flex flex-col gap-moaft-gap-l rounded-moaft-l border border-border-neutral-default bg-surface-light p-moaft-padding-xl">
              <div className="flex items-center justify-between">
                <p className="typo-ko-label-1-medium text-fg-neutral-caption">관심</p>
                <p className="typo-ko-caption-regular text-fg-neutral-caption">
                  {tags.length}/{MAX_TAGS}
                </p>
              </div>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-moaft-gap-s">
                  {tags.map((tag) => (
                    <TagChip
                      key={tag}
                      label={tag}
                      removeButton
                      onRemove={() => setTags((prev) => prev.filter((t) => t !== tag))}
                    />
                  ))}
                </div>
              )}
              <ActionButton
                label="추가하기"
                variant="tertiary"
                size="S"
                trailingIcon={<img src={iconPlus} alt="" aria-hidden="true" />}
                onClick={() => setShowTagModal(true)}
              />
            </section>

            {/* 링크 */}
            <section className="flex flex-col gap-moaft-gap-l rounded-moaft-l border border-border-neutral-default bg-surface-light p-moaft-padding-xl">
              <p className="typo-ko-label-1-medium text-fg-neutral-caption">링크</p>
              <div className="flex flex-col gap-moaft-gap-m">
                {links.map((link, i) => (
                  <div key={i} className="flex gap-moaft-gap-m">
                    <div className="w-[220px] shrink-0">
                      <TextField
                        id={`link-name-${i}`}
                        label="링크 이름"
                        value={link.name}
                        onChange={(v) => handleLinkChange(i, "name", v)}
                        maxLength={10}
                        placeholder="링크 이름, 채널명"
                        showCaption={false}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <TextField
                        id={`link-url-${i}`}
                        label="주소"
                        value={link.url}
                        onChange={(v) => handleLinkChange(i, "url", v)}
                        placeholder="링크 주소를 입력해주세요"
                        showCaption={false}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </main>
      </div>

      {/* 나가기 확인 다이얼로그 */}
      {showExitDialog && (
        <Dialog
          type="confirm"
          title={"수정 중인 내용이 있어요.\n취소하고 나가시겠어요?"}
          description="프로필 편집을 취소하실 경우, 수정 사항이 저장되지 않습니다."
          primaryLabel="나가기"
          secondaryLabel="계속 수정"
          onPrimaryClick={() => navigate("/mypage")}
          onSecondaryClick={() => setShowExitDialog(false)}
          onClose={() => setShowExitDialog(false)}
        />
      )}

      {/* 태그 선택 모달 */}
      {showTagModal && (
        <TagInputModal
          initialSelected={tags}
          onConfirm={(selected) => {
            setTags(selected);
            setShowTagModal(false);
          }}
          onClose={() => setShowTagModal(false)}
        />
      )}

      {/* 오류 토스트 */}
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
