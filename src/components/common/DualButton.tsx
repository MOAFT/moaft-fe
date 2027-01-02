type DualButtonProps = {
  resetLabel?: string; // 왼쪽(초기화) 버튼 문구. 기본값은 '초기화'
  primaryLabel: string; // 오른쪽(주요) 버튼 문구
  primaryDisabled?: boolean; // 주요 버튼 비활성화 여부
  onReset?: () => void; // 왼쪽 버튼 클릭 시 실행
  onPrimary?: () => void; // 오른쪽 버튼 클릭 시 실행
  className?: string;
};

export default function DualButton({
  resetLabel = "초기화",
  primaryLabel,
  primaryDisabled = false,
  onReset,
  onPrimary,
  className = "",
}: DualButtonProps) {
  return (
    <div
      className={`flex items-center gap-moaft-gap-xs rounded-full bg-fill-tertiary-assistive p-moaft-padding-s ${className}`}
    >
      <button
        type="button"
        onClick={onReset}
        className="typo-ko-label-1-medium flex h-12 items-center justify-center rounded-full bg-fill-tertiary-assistive px-moaft-padding-xl text-fg-neutral-title hover:shadow-[inset_0_0_0_9999px_var(--color-fill-state-hover)] active:shadow-[inset_0_0_0_9999px_var(--color-fill-state-pressed)]"
      >
        {resetLabel}
      </button>
      <button
        type="button"
        disabled={primaryDisabled}
        onClick={onPrimary}
        className="typo-ko-label-1-medium flex h-12 items-center justify-center rounded-full bg-fill-primary-default px-moaft-padding-xl enabled:hover:shadow-[inset_0_0_0_9999px_var(--color-fill-state-hover)] enabled:active:shadow-[inset_0_0_0_9999px_var(--color-fill-state-pressed)] disabled:cursor-not-allowed disabled:shadow-[inset_0_0_0_9999px_var(--color-fill-state-disabled)] disabled:text-fg-primary-weak text-fg-neutral-inverse"
      >
        {primaryLabel}
      </button>
    </div>
  );
}
