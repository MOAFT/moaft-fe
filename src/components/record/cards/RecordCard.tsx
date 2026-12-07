
import Badge from "../../ui/Badge";
import IconButton from "../../ui/IconButton";

import iconBookmark from "../../../assets/icons/IconBookmark.svg";

type RecordCardProps = {
  title: string;
  date: string;
  authorId?: string;
  thumbnailSrc?: string;
  type?: "personal" | "shared";
  state?: "default" | "hover";
  statusLabel?: string;
  categoryLabel?: string;
  fullWidth?: boolean;
  onClick?: () => void;
  onBookmark?: () => void;
  className?: string;
};

export default function RecordCard({
  title,
  date,
  authorId,
  thumbnailSrc,
  type = "personal",
  state = "default",
  statusLabel = "Progress",
  categoryLabel = "이미지",
  fullWidth = false,
  onClick,
  onBookmark,
  className = "",
}: RecordCardProps) {
  const isShared = type === "shared";
  const isHover = state === "hover";

  const overlayClass = isHover
    ? "opacity-100"
    : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100";

  return (
    <article
      className={`
        group relative flex max-w-full shrink-0 flex-col
        items-start gap-moaft-gap-m
        rounded-moaft-m p-moaft-padding-m
        ${fullWidth ? "w-full" : "w-[340px]"}
        ${
          isShared
            ? "bg-fill-tertiary-inverse"
            : "bg-surface-light"
        }
        hover:shadow-[inset_0_0_0_9999px_var(--color-fill-state-hover)]
        ${
          isHover
            ? "shadow-[inset_0_0_0_9999px_var(--color-fill-state-hover)]"
            : ""
        }
        ${className}
      `}
    >
      {onClick && (
        <button
          type="button"
          aria-label={`${title} 기록 열기`}
          onClick={onClick}
          className="
            absolute inset-0 z-10
            cursor-pointer rounded-moaft-m
            focus-visible:outline-2
            focus-visible:outline-border-primary-default
          "
        />
      )}

      <div
        className="
          relative h-[200px] w-full shrink-0
          overflow-hidden rounded-moaft-s
          bg-surface-subtle
        "
      >
        {thumbnailSrc && (
          <img
            src={thumbnailSrc}
            alt=""
            draggable={false}
            className="block size-full object-cover"
          />
        )}

        <div
          aria-hidden="true"
          className={`
            pointer-events-none absolute inset-0
            bg-fill-state-hover
            ${overlayClass}
          `}
        />

        <div
          className={`
            pointer-events-none absolute inset-x-0 top-0 z-20
            flex items-start justify-between
            gap-moaft-gap-s
            px-moaft-padding-s py-moaft-padding-m
            ${
              isHover
                ? "opacity-100"
                : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100"
            }
          `}
        >
          <div className="flex min-w-0 flex-wrap items-center gap-moaft-gap-xs">
            {statusLabel && (
              <Badge
                label={statusLabel}
                type="solid"
                size="S"
                leadingIcon={false}
              />
            )}

            {categoryLabel && (
              <Badge
                label={categoryLabel}
                type="subtle"
                size="S"
                leadingIcon={false}
              />
            )}
          </div>

          <div
            className={`
              shrink-0
              [&_button]:bg-fill-tertiary-default!
              ${
                isHover
                  ? "pointer-events-auto"
                  : "group-hover:pointer-events-auto group-focus-within:pointer-events-auto [@media(hover:none)]:pointer-events-auto"
              }
            `}
          >
            <IconButton
              icon={<img src={iconBookmark} alt="" />}
              variant="fill"
              size="L"
              ariaLabel={`${title} 북마크`}
              onClick={onBookmark}
              disabled={!onBookmark}
            />
          </div>
        </div>
      </div>

      <div className="flex w-full items-end justify-between gap-moaft-gap-s">
        <div className="flex min-w-0 flex-1 flex-col">
          <p
            title={title}
            className="truncate typo-ko-body-semibold text-fg-neutral-title"
          >
            {title}
          </p>

          {isShared && (
            <p className="truncate typo-eng-label-2-regular text-fg-neutral-description">
              {authorId ? `by @${authorId}` : ""}
            </p>
          )}
        </div>

        <p className="shrink-0 whitespace-nowrap text-right typo-ko-label-2-regular text-fg-neutral-description">
          {date}
        </p>
      </div>
    </article>
  );
}
