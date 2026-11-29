
import iconCheck from "../../assets/icons/IconCheck.svg";

type SelectMenuItemProps = {
  label: string;
  state?: "default" | "hover" | "selected" | "disabled";
  onClick?: () => void;
  className?: string;
};

export default function SelectMenuItem({
  label,
  state = "default",
  onClick,
  className = "",
}: SelectMenuItemProps) {
  const stateClasses = {
    default:
      "typo-ko-body-regular text-fg-neutral-title hover:bg-fill-state-hover",
    hover:
      "typo-ko-body-regular text-fg-neutral-title bg-fill-state-hover",
    selected:
      "typo-ko-body-medium text-fg-primary-default",
    disabled:
      "typo-ko-body-regular text-fg-neutral-weak cursor-not-allowed",
  };

  return (
    <button
      type="button"
      disabled={state === "disabled"}
      aria-pressed={state === "selected"}
      onClick={onClick}
      className={`
        flex min-h-10 w-full min-w-0 shrink-0
        items-center gap-moaft-gap-s
        rounded-moaft-s
        px-moaft-padding-m py-moaft-padding-s
        text-left
        focus-visible:outline-2
        focus-visible:outline-border-primary-default
        ${stateClasses[state]}
        ${className}
      `}
    >
      <span className="min-w-0 flex-1 break-words">
        {label}
      </span>

    {state === "selected" && (
        <span
            aria-hidden="true"
            className="size-5 shrink-0 bg-fg-primary-default"
            style={{
            maskImage: `url("${iconCheck}")`,
            maskSize: "contain",
            maskRepeat: "no-repeat",
            maskPosition: "center",
            }}
        />
    )}
    </button>
  );
}
