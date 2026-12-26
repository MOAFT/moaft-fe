import ActionButton from "../ui/ActionButton";

export default function ProfileCompleteCard() {
  return (
    <div className="flex w-full flex-col items-center gap-moaft-gap-m rounded-moaft-m bg-surface-light p-moaft-padding-l shadow-[0px_2px_15px_rgba(33,34,39,0.08)]">
      <div className="flex w-full flex-col gap-moaft-gap-xs">
        <p className="typo-ko-body-semibold text-fg-primary-strong">프로필 완성하기</p>
        <p className="typo-ko-label-2-regular text-fg-neutral-caption">
          관심 분야와 웹사이트를 등록해 보세요.
          <br />
          방문자가 내 작업을 바로 보러 올 수 있어요.
        </p>
      </div>
      <ActionButton label="프로필 편집" href="/mypage/edit" fullWidth />
    </div>
  );
}
