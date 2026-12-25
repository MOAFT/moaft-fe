
import iconCheckRound from "../../assets/icons/IconCheckRound.svg";

type LNBItemProps = {
  label: string;
  selected?: boolean;
  showIcon?: boolean;
  onClick?: () => void;
  className?: string;
};

export default function LNBItem({
  label,
  selected = false,
  showIcon = false,
  onClick,
  className = "",
}: LNBItemProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`
        relative inline-flex h-11 w-fit shrink-0
        items-center justify-center
        gap-moaft-gap-xs
        p-moaft-padding-s
        typo-ko-heading-2-semibold whitespace-nowrap
        cursor-pointer
        focus-visible:outline-2
        focus-visible:outline-border-primary-default
        ${
          selected
            ? "text-fg-neutral-title"
            : "text-fg-neutral-caption"
        }
        ${className}
      `}
    >
      <span>{label}</span>

      {showIcon && (
        <span
          aria-hidden="true"
          className={`size-6 shrink-0 ${selected ? "bg-fg-primary-assistive" : "bg-border-primary-default"}`}
          style={{
            maskImage: `url("${iconCheckRound}")`,
            maskSize: "contain",
            maskRepeat: "no-repeat",
            maskPosition: "center",
          }}
        />
      )}

      {selected && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[2px] bg-border-primary-default"
        />
      )}
    </button>
  );
}
