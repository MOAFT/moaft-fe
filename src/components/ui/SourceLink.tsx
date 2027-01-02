import iconForward from "../../assets/icons/IconForward.svg";

type SourceLinkProps = {
  title?: string;
  authorId?: string;
  unavailable?: boolean;
  onClick?: () => void;
  className?: string;
};

export default function SourceLink({
  title = "",
  authorId,
  unavailable = false,
  onClick,
  className = "",
}: SourceLinkProps) {
  if (unavailable) {
    return (
      <div
        className={`
          flex min-h-6 w-fit max-w-full
          items-center justify-end
          typo-ko-label-2-regular
          text-fg-neutral-description
          ${className}
        `}
      >
        원본이 비공개되거나 삭제되었어요.
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      aria-label={`${title}${authorId ? ` @${authorId}` : ""} 원본 기록 보기`}
      className={`
        group inline-flex min-h-6 w-fit max-w-full
        items-center justify-end
        gap-moaft-gap-xs
        rounded-moaft-s
        typo-ko-label-2-regular
        text-fg-neutral-description
        enabled:cursor-pointer
        enabled:hover:text-fg-neutral-title
        enabled:active:text-fg-primary-default
        focus-visible:text-fg-neutral-title
        focus-visible:outline
        focus-visible:outline-border-primary-default
        focus-visible:outline-offset-1
        ${className}
      `}
    >
      <span
        title={title}
        className="
          min-w-0 max-w-[144px] truncate
          group-enabled:group-hover:underline
          group-enabled:group-active:underline
        "
      >
        {title}
      </span>

      {authorId && (
        <span
          className="
            shrink-0 whitespace-nowrap
            group-enabled:group-hover:underline
            group-enabled:group-active:underline
          "
        >
          @{authorId}
        </span>
      )}

      <span
        aria-hidden="true"
        className="size-5 shrink-0 bg-current"
        style={{
          mask: `url("${iconForward}") center / contain no-repeat`,
        }}
      />
    </button>
  );
}