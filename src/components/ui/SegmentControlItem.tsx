type SegmentControlItemProps = {
  label: string;
  selected?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
};

export default function SegmentControlItem({
  label,
  selected = false,
  disabled = false,
  onClick,
  className = "",
}: SegmentControlItemProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
      className={`
        inline-flex min-h-9 min-w-[76px]
        flex-1 items-center justify-center
        gap-moaft-gap-xs
        rounded-moaft-s
        px-moaft-padding-m py-moaft-padding-s
        typo-ko-label-2-regular
        cursor-pointer
        ${
          selected
            ? "bg-fill-tertiary-default text-fg-neutral-inverse"
            : "bg-fill-tertiary-assistive text-fg-neutral-title"
        }
        enabled:hover:shadow-[inset_0_0_0_9999px_var(--color-fill-state-hover)]
        enabled:active:shadow-[inset_0_0_0_9999px_var(--color-fill-state-pressed)]
        disabled:shadow-[inset_0_0_0_9999px_var(--color-fill-state-disabled)]
        disabled:text-fg-neutral-weak
        disabled:cursor-not-allowed
        focus-visible:outline-2
        focus-visible:outline-border-primary-default
        ${className}
      `}
    >
      <span className="truncate text-center">{label}</span>
    </button>
  );
}