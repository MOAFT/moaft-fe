import Badge from "../../ui/Badge";
import IconButton from "../../ui/IconButton";

import iconBookmark from "../../../assets/icons/IconBookmark.svg";
import iconBookmarkFilled from "../../../assets/icons/IconBookmarkFilled.svg";
import iconCheck from "../../../assets/icons/IconCheck.svg";
import iconClose from "../../../assets/icons/IconClose.svg";
import iconViewOff from "../../../assets/icons/IconView-off.svg";

type RecordCardProps = {
  title?: string;
  date?: string;
  authorId?: string;
  thumbnailSrc?: string;
  type?: "personal" | "shared" | "loading";
  state?: "default" | "hover";
  statusLabel?: string;
  categoryLabel?: string;
  onClick?: () => void;
  onBookmark?: () => void;
  bookmarked?: boolean;
  unavailable?: boolean;
  selection?: {
    selected: boolean;
    onToggle: () => void;
  };
  className?: string;
};

const CARD_WIDTH_CLASS =
  "w-full min-w-[300px] max-w-[400px] flex-1 basis-0 max-md:min-w-[min(300px,100%)] max-md:max-w-[440px]";

export default function RecordCard({
  title = "",
  date = "",
  authorId,
  thumbnailSrc,
  type = "personal",
  state = "default",
  statusLabel = "Progress",
  categoryLabel = "이미지",
  onClick,
  onBookmark,
  bookmarked,
  unavailable = false,
  selection,
  className = "",
}: RecordCardProps) {
  if (type === "loading") {
    return (
      <div
        aria-hidden="true"
        className={`flex flex-col items-start gap-moaft-gap-m overflow-hidden p-moaft-padding-m ${CARD_WIDTH_CLASS} ${className}`}
      >
        <div className="h-[200px] w-full rounded-moaft-m bg-surface-subtle" />
        <div className="h-5 w-full rounded-moaft-m bg-surface-subtle" />
        <div className="h-4 w-[120px] rounded-moaft-m bg-surface-subtle" />
      </div>
    );
  }

  const isShared = type === "shared";
  const isUnavailable = isShared && unavailable;
  const isHover = state === "hover";
  const cardSelection = isUnavailable ? undefined : selection;

  const actionIcon = cardSelection
    ? cardSelection.selected
      ? iconClose
      : iconCheck
    : bookmarked
      ? iconBookmarkFilled
      : iconBookmark;

  const actionLabel = cardSelection
    ? `${title} ${cardSelection.selected ? "선택 해제" : "선택"}`
    : `${title || "열람 불가 기록"} ${
        bookmarked === undefined
          ? "북마크"
          : bookmarked
            ? "북마크 해제"
            : "북마크 저장"
      }`;

  const onAction = cardSelection?.onToggle ?? onBookmark;

  // 모바일과 터치 환경에서는 배지와 액션 버튼을 항상 표시
  const hoverOnlyClass = isHover
    ? "opacity-100"
    : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 max-md:opacity-100 [@media(hover:none)]:opacity-100";

  return (
    <article
      className={`
        group relative flex flex-col items-start gap-moaft-gap-m
        rounded-moaft-m p-moaft-padding-m
        transition-shadow duration-[var(--motion-duration-fast)]
        ease-[var(--motion-easing-standard)] motion-reduce:transition-none
        ${CARD_WIDTH_CLASS}
        ${isShared ? "bg-fill-tertiary-inverse" : "bg-surface-light"}
        md:hover:shadow-[inset_0_0_0_9999px_var(--color-fill-state-hover)]
        ${
          isHover
            ? "md:shadow-[inset_0_0_0_9999px_var(--color-fill-state-hover)]"
            : ""
        }
        ${className}
      `}
    >
      {onClick && !isUnavailable && (
        <button
          type="button"
          aria-label={`${title} 기록 열기`}
          onClick={onClick}
          className="absolute inset-0 z-10 cursor-pointer rounded-moaft-m focus-visible:outline-2 focus-visible:outline-border-primary-default"
        />
      )}

      <div
        className={`relative h-[200px] w-full shrink-0 overflow-hidden rounded-moaft-s ${
          isUnavailable ? "bg-gray-50" : "bg-surface-subtle"
        }`}
      >
        {isUnavailable ? (
          <div
            className={`absolute left-1/2 top-1/2 flex size-[42px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-moaft-full ${
              isHover
                ? "bg-gray-100 md:bg-gray-200"
                : "bg-gray-100 md:group-hover:bg-gray-200 md:group-focus-within:bg-gray-200"
            }`}
          >
            <span
              aria-hidden="true"
              className="size-6 bg-fg-neutral-weak"
              style={{
                mask: `url("${iconViewOff}") center / contain no-repeat`,
              }}
            />
          </div>
        ) : (
          thumbnailSrc && (
            <img
              src={thumbnailSrc}
              alt=""
              draggable={false}
              className="block size-full object-cover"
            />
          )
        )}

        {!isUnavailable && (
          <div
            aria-hidden="true"
            className={`
              pointer-events-none absolute inset-0 bg-fill-state-hover
              transition-opacity duration-[var(--motion-duration-fast)]
              ease-[var(--motion-easing-standard)] motion-reduce:transition-none
              opacity-0
              ${
                isHover
                  ? "md:opacity-100"
                  : "md:group-hover:opacity-100 md:group-focus-within:opacity-100"
              }
            `}
          />
        )}

        <div
          className={`pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-moaft-gap-s px-moaft-padding-s py-moaft-padding-m transition-opacity duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-standard)] motion-reduce:transition-none ${hoverOnlyClass}`}
        >
          <div className="flex min-w-0 flex-wrap items-center gap-moaft-gap-xs">
            {!isUnavailable && statusLabel && (
              <Badge
                label={statusLabel}
                type="solid"
                size="S"
                leadingIcon={false}
              />
            )}

            {!isUnavailable && categoryLabel && (
              <Badge
                label={categoryLabel}
                type="subtle"
                size="S"
                leadingIcon={false}
              />
            )}
          </div>

          {/* 공유 기록은 북마크, 참조 기록은 선택·해제 버튼 */}
          {(isShared || cardSelection) && (
            <div
              className={`shrink-0 ${
                isUnavailable || cardSelection
                  ? ""
                  : "[&_button]:bg-fill-tertiary-default!"
              } ${
                isHover
                  ? "pointer-events-auto"
                  : "group-hover:pointer-events-auto group-focus-within:pointer-events-auto max-md:pointer-events-auto [@media(hover:none)]:pointer-events-auto"
              }`}
            >
              <IconButton
                icon={<img src={actionIcon} alt="" />}
                variant="fill"
                size="L"
                ariaLabel={actionLabel}
                onClick={onAction}
                disabled={!onAction}
              />
            </div>
          )}
        </div>
      </div>

      {isUnavailable ? (
        <div className="flex w-full min-w-0 flex-col">
          <p className="typo-ko-body-semibold text-fg-neutral-caption">
            [열람 불가 기록]
          </p>

          <p className="typo-ko-label-2-regular text-fg-neutral-weak">
            원본이 비공개되거나 삭제되었어요.
          </p>
        </div>
      ) : isShared ? (
        <div className="flex w-full min-w-0 flex-col">
          <p
            title={title}
            className="truncate typo-ko-body-semibold text-fg-neutral-title"
          >
            {title}
          </p>

          <div className="flex w-full items-center gap-moaft-gap-s text-fg-neutral-description">
            <p className="min-w-0 flex-1 truncate typo-eng-label-2-regular">
              {authorId ? `by @${authorId}` : ""}
            </p>

            <p className="shrink-0 whitespace-nowrap text-right typo-ko-label-2-regular">
              {date}
            </p>
          </div>
        </div>
      ) : (
        <div className="flex w-full items-end justify-between gap-moaft-gap-s max-md:items-center max-md:gap-moaft-gap-m">
          <p
            title={title}
            className="min-w-0 flex-1 truncate typo-ko-body-semibold text-fg-neutral-title"
          >
            {title}
          </p>

          <p className="shrink-0 whitespace-nowrap text-right typo-ko-label-2-regular text-fg-neutral-description">
            {date}
          </p>
        </div>
      )}
    </article>
  );
}