
type ThumbnailCardProps = {
  title: string;
  description?: string;
  thumbnailSrc?: string;
  selected?: boolean;
  state?: "default" | "hover" | "disabled";
  onClick?: () => void;
  className?: string;
};

export default function ThumbnailCard({
  title,
  description = "GPT",
  thumbnailSrc,
  selected = false,
  state = "default",
  onClick,
  className = "",
}: ThumbnailCardProps) {
  const isDisabled = state === "disabled";
  const isHover = state === "hover";

  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={isDisabled}
      onClick={onClick}
      className={`
        flex w-[88px] shrink-0 flex-col
        items-start gap-moaft-gap-xs
        rounded-moaft-m
        bg-fill-tertiary-inverse
        p-moaft-padding-xs text-left
        cursor-pointer disabled:cursor-not-allowed
        enabled:hover:shadow-[inset_0_0_0_9999px_var(--color-fill-state-hover)]
        focus-visible:outline-2
        focus-visible:outline-border-primary-default
        ${
          isHover
            ? "shadow-[inset_0_0_0_9999px_var(--color-fill-state-hover)]"
            : ""
        }
        ${className}
      `}
    >
      <span
        className={`
          relative isolate block size-20 shrink-0
          overflow-hidden rounded-moaft-s
          bg-surface-subtle
          ring-1 ring-inset
          ${
            selected && !isDisabled
              ? "ring-border-primary-default"
              : "ring-border-neutral-weak"
          }
        `}
      >
        {thumbnailSrc && (
          <img
            src={thumbnailSrc}
            alt=""
            draggable={false}
            className="block size-full object-cover"
          />
        )}

        {isDisabled && (
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-fill-state-disabled"
          />
        )}

        <span
          aria-hidden="true"
          className={`
            pointer-events-none absolute inset-0
            rounded-moaft-s ring-1 ring-inset
            ${
              selected && !isDisabled
                ? "ring-border-primary-default"
                : "ring-border-neutral-weak"
            }
          `}
        />
      </span>

      <span className="flex w-full min-w-0 flex-col">
        <span
          title={title}
          className={`
            w-full truncate typo-ko-label-2-medium
            ${
              isDisabled
                ? "text-fg-neutral-weak"
                : "text-fg-neutral-description"
            }
          `}
        >
          {title}
        </span>

        <span
          title={description}
          className="w-full truncate typo-ko-caption-regular text-fg-neutral-caption"
        >
          {description}
        </span>
      </span>
    </button>
  );
}
