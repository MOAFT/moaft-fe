import ActionButton from "./ActionButton";

type DualButtonProps = {
  primaryLabel: string;
  secondaryLabel: string;
  primaryDisabled?: boolean;
  secondaryDisabled?: boolean;
  onPrimaryClick?: () => void;
  onSecondaryClick?: () => void;
  className?: string;
};

export default function DualButton({
  primaryLabel,
  secondaryLabel,
  primaryDisabled = false,
  secondaryDisabled = false,
  onPrimaryClick,
  onSecondaryClick,
  className = "",
}: DualButtonProps) {
  return (
    <div
      className={`
        inline-flex w-fit shrink-0
        items-center gap-moaft-gap-xs
        rounded-moaft-full
        bg-fill-tertiary-assistive
        p-moaft-padding-s
        [&_button]:rounded-moaft-full
        ${className}
      `}
    >
      <ActionButton
        label={secondaryLabel}
        variant="tertiary"
        size="M"
        disabled={secondaryDisabled}
        onClick={onSecondaryClick}
      />

      <ActionButton
        label={primaryLabel}
        variant="primary"
        size="M"
        disabled={primaryDisabled}
        onClick={onPrimaryClick}
      />
    </div>
  );
}